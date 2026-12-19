#!/usr/bin/env bash
# One-time, in Google Cloud Shell: Firestore + Auth + web app config for Bazardino.
P=bazardino-6d1c4
SA=github-deploy@$P.iam.gserviceaccount.com
gcloud services enable firestore.googleapis.com firebaserules.googleapis.com identitytoolkit.googleapis.com firebase.googleapis.com --project "$P"
gcloud firestore databases describe --database='(default)' --project "$P" >/dev/null 2>&1 || \
  gcloud firestore databases create --location=nam5 --type=firestore-native --project "$P"
for r in roles/firebaserules.admin roles/datastore.indexAdmin roles/datastore.viewer; do
  gcloud projects add-iam-policy-binding "$P" --member="serviceAccount:$SA" --role="$r" --condition=None --quiet >/dev/null && echo "OK $r"
done
T=$(gcloud auth print-access-token)
H=(-H "Authorization: Bearer $T" -H "x-goog-user-project: $P" -H "Content-Type: application/json")
# Turn on Firebase Authentication (Identity Platform) if not on yet.
curl -s -X POST "${H[@]}" "https://identitytoolkit.googleapis.com/v2/projects/$P/identityPlatform:initializeAuth" -d '{}' >/dev/null
# Authorized domains for sign-in.
curl -s -X PATCH "${H[@]}" "https://identitytoolkit.googleapis.com/admin/v2/projects/$P/config?updateMask=authorizedDomains" \
  -d '{"authorizedDomains":["localhost","bazardino-6d1c4.firebaseapp.com","bazardino-6d1c4.web.app","bazardino.com","www.bazardino.com"]}' >/dev/null && echo AUTH_DOMAINS_OK
# Web app (create once) and its public config.
APP=$(curl -s "${H[@]}" "https://firebase.googleapis.com/v1beta1/projects/$P/webApps" | python3 -c 'import json,sys;a=json.load(sys.stdin).get("apps",[]);print(a[0]["appId"] if a else "")')
if [ -z "$APP" ]; then
  curl -s -X POST "${H[@]}" "https://firebase.googleapis.com/v1beta1/projects/$P/webApps" -d '{"displayName":"Bazardino web"}' >/dev/null
  sleep 15
  APP=$(curl -s "${H[@]}" "https://firebase.googleapis.com/v1beta1/projects/$P/webApps" | python3 -c 'import json,sys;a=json.load(sys.stdin).get("apps",[]);print(a[0]["appId"] if a else "")')
fi
echo "APP=$APP"
curl -s "${H[@]}" "https://firebase.googleapis.com/v1beta1/projects/$P/webApps/$APP/config" | python3 -c 'import json,sys;c=json.load(sys.stdin);print("CONFIG="+json.dumps({k:c.get(k) for k in ("apiKey","authDomain","projectId","appId","storageBucket","messagingSenderId")}))'
echo BACKEND_DONE
