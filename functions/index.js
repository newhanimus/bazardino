/**
 * Bazardino server functions (Cloud Functions for Firebase, 2nd gen).
 * Cheapest settings: smallest memory, no always-on instance, at most 2 instances, one region.
 *
 * zohoMail: the site owner's inbox (contact@bazardino.com) inside the money dashboard, through the Zoho Mail API.
 * The owner connects Zoho once (Self Client: client id, client secret, one-time code). The refresh token is kept in
 * secrets/zoho, which no browser can read (Firestore rules have no access to it). Actions: status, connect, list, get,
 * send, disconnect. Only the dashboard owner (meta/owner) can call it. Ported from EduLevel's inbox.
 */
import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { setGlobalOptions } from 'firebase-functions/v2';
import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

setGlobalOptions({ region: 'us-central1', memory: '256MiB', minInstances: 0, maxInstances: 2, concurrency: 20 });
initializeApp();
const db = getFirestore();
const need = (ok, code, msg) => { if (!ok) throw new HttpsError(code, msg); };

const ZOHO_DCS = ['com', 'eu', 'in', 'com.au', 'jp', 'ca', 'sa', 'com.cn'];
const zAccounts = (dc) => `https://accounts.zoho.${dc}`;
const zMail = (dc) => `https://mail.zoho.${dc}`;
let zohoToken = null; // { token, exp, key }

async function zohoFetch(url, opts = {}) {
  const res = await fetch(url, { ...opts, signal: AbortSignal.timeout(20000) });
  const text = await res.text();
  let body; try { body = JSON.parse(text); } catch { body = { raw: text.slice(0, 300) }; }
  if (!res.ok || (body.status && body.status.code && body.status.code >= 400)) {
    const why = (body.data && (body.data.errorCode || body.data.moreInfo)) || body.error || (body.status && body.status.description) || res.status;
    throw new HttpsError(res.status === 401 ? 'unauthenticated' : 'failed-precondition', `zoho: ${why}`);
  }
  return body;
}
async function zohoAccess() {
  const sec = (await db.doc('secrets/zoho').get()).data();
  need(sec && sec.refreshToken, 'failed-precondition', 'zoho-not-connected');
  const key = sec.refreshToken.slice(-8);
  if (zohoToken && zohoToken.key === key && zohoToken.exp > Date.now() + 60000) return { token: zohoToken.token, sec };
  const q = new URLSearchParams({ refresh_token: sec.refreshToken, client_id: sec.clientId, client_secret: sec.clientSecret, grant_type: 'refresh_token' });
  const r = await zohoFetch(`${zAccounts(sec.dc)}/oauth/v2/token?${q}`, { method: 'POST' });
  need(r.access_token, 'failed-precondition', `zoho: ${r.error || 'no token'}`);
  zohoToken = { token: r.access_token, exp: Date.now() + (Number(r.expires_in) || 3600) * 1000, key };
  return { token: r.access_token, sec };
}
const zHeaders = (token) => ({ Authorization: `Zoho-oauthtoken ${token}`, Accept: 'application/json', 'Content-Type': 'application/json' });
async function zohoAccounts(token, dc) {
  const r = await zohoFetch(`${zMail(dc)}/api/accounts`, { headers: zHeaders(token) });
  return (r.data || []).map((a) => ({ accountId: String(a.accountId), email: a.primaryEmailAddress || a.mailboxAddress || '',
    addresses: [...new Set([a.primaryEmailAddress, ...((a.emailAddress || []).map((e) => e.mailId || e))].filter(Boolean))] }));
}
const unent = (v) => String(v || '').replace(/&(quot|lt|gt|#39|apos|amp);/g, (_, e) => ({ quot: '"', lt: '<', gt: '>', '#39': "'", apos: "'", amp: '&' })[e]);
const cleanMsg = (m) => ({ messageId: String(m.messageId), folderId: String(m.folderId || ''), from: unent(m.fromAddress || m.sender), sender: unent(m.sender),
  to: unent(m.toAddress), subject: unent(m.subject), summary: unent(m.summary),
  time: Number(m.receivedTime || m.sentDateInGMT || 0), unread: String(m.status) === '0', attachments: Number(m.hasAttachment) > 0 });

async function isOwner(uid) {
  const o = (await db.doc('meta/owner').get()).data();
  return !!(o && o.uid && o.uid === uid);
}

export const zohoMail = onCall({ cors: ['https://bazardino.com', 'https://www.bazardino.com', 'https://bazardino-6d1c4.web.app'], timeoutSeconds: 60 }, async (req) => {
  need(req.auth, 'unauthenticated', 'sign-in');
  need(await isOwner(req.auth.uid), 'permission-denied', 'owner-only');
  const d = req.data || {}, action = d.action;
  if (action === 'status') {
    const s = (await db.doc('secrets/zoho').get()).data();
    return { connected: !!(s && s.refreshToken), dc: s ? s.dc : null };
  }
  if (action === 'connect') {
    const dc = ZOHO_DCS.includes(d.dc) ? d.dc : 'com';
    need([d.clientId, d.clientSecret, d.code].every((v) => typeof v === 'string' && v.trim() && v.length < 400), 'invalid-argument', 'missing');
    const q = new URLSearchParams({ code: d.code.trim(), client_id: d.clientId.trim(), client_secret: d.clientSecret.trim(), grant_type: 'authorization_code' });
    const r = await zohoFetch(`${zAccounts(dc)}/oauth/v2/token?${q}`, { method: 'POST' });
    need(r.refresh_token, 'failed-precondition', `zoho: ${r.error || 'no refresh token (generate a new code with offline access)'}`);
    zohoToken = { token: r.access_token, exp: Date.now() + (Number(r.expires_in) || 3600) * 1000, key: r.refresh_token.slice(-8) };
    const accounts = await zohoAccounts(r.access_token, dc);
    need(accounts.length, 'failed-precondition', 'zoho: no mail account');
    await db.doc('secrets/zoho').set({ dc, clientId: d.clientId.trim(), clientSecret: d.clientSecret.trim(), refreshToken: r.refresh_token, at: new Date().toISOString() });
    return { accounts };
  }
  if (action === 'disconnect') { await db.doc('secrets/zoho').delete(); zohoToken = null; return { ok: true }; }
  const { token, sec } = await zohoAccess(), dc = sec.dc;
  const accounts = await zohoAccounts(token, dc);
  const acct = accounts.find((a) => a.accountId === String(d.accountId || '')) || accounts[0];
  need(acct, 'failed-precondition', 'zoho: no mail account');
  const base = `${zMail(dc)}/api/accounts/${acct.accountId}`;
  if (action === 'list') {
    const folders = (await zohoFetch(`${base}/folders`, { headers: zHeaders(token) })).data || [];
    const want = d.folder === 'sent' ? 'sent' : 'inbox';
    const f = folders.find((x) => String(x.folderType || x.folderName || '').toLowerCase() === want) || folders.find((x) => String(x.folderName || '').toLowerCase() === want);
    need(f, 'failed-precondition', 'zoho: folder');
    const start = Math.max(1, Number(d.start) || 1), limit = Math.min(50, Math.max(5, Number(d.limit) || 30));
    const q = new URLSearchParams({ folderId: f.folderId, start, limit, includeto: 'true' });
    const r = await zohoFetch(`${base}/messages/view?${q}`, { headers: zHeaders(token) });
    return { accounts, account: acct, folderId: String(f.folderId), unread: Number(f.unreadCount) || 0, messages: (r.data || []).map(cleanMsg) };
  }
  if (action === 'get') {
    need(/^\d+$/.test(String(d.messageId)) && /^\d+$/.test(String(d.folderId)), 'invalid-argument', 'ids');
    const r = await zohoFetch(`${base}/folders/${d.folderId}/messages/${d.messageId}/content`, { headers: zHeaders(token) });
    await zohoFetch(`${base}/updatemessage`, { method: 'PUT', headers: zHeaders(token), body: JSON.stringify({ mode: 'markAsRead', messageId: [String(d.messageId)] }) }).catch(() => {});
    return { content: String((r.data && r.data.content) || '') };
  }
  if (action === 'send') {
    const from = String(d.fromAddress || ''), to = String(d.toAddress || '').trim(), subject = String(d.subject || '').slice(0, 300), content = String(d.content || '');
    need(acct.addresses.map((x) => x.toLowerCase()).includes(from.toLowerCase()), 'invalid-argument', 'from');
    need(/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+(\s*[,;]\s*[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+)*$/.test(to), 'invalid-argument', 'to');
    need(content.trim() && content.length < 100000, 'invalid-argument', 'content');
    const html = content.split('\n').map((l) => l.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))).join('<br>');
    const body = { fromAddress: from, toAddress: to.replace(/;/g, ','), subject, content: html, mailFormat: 'html' };
    const url = d.replyTo ? `${base}/messages/${String(d.replyTo).replace(/\D/g, '')}` : `${base}/messages`;
    if (d.replyTo) body.action = 'reply';
    await zohoFetch(url, { method: 'POST', headers: zHeaders(token), body: JSON.stringify(body) });
    return { ok: true };
  }
  throw new HttpsError('invalid-argument', 'action');
});
