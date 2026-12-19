#!/usr/bin/env bash
# One-time, in Google Cloud Shell: reCAPTCHA Enterprise key + App Check registration for the Bazardino web app.
P=bazardino-6d1c4
APP=1:625007438776:web:c2a94a58824391b0227d4d
gcloud services enable recaptchaenterprise.googleapis.com firebaseappcheck.googleapis.com --project "$P"
KEY=$(gcloud recaptcha keys list --project "$P" --format='value(name)' --filter='displayName=bazardino-web' 2>/dev/null | head -1 | sed 's#.*/##')
if [ -z "$KEY" ]; then
  KEY=$(gcloud recaptcha keys create --project "$P" --display-name=bazardino-web --web \
    --domains=bazardino.com,www.bazardino.com,bazardino-6d1c4.web.app,bazardino-6d1c4.firebaseapp.com \
    --integration-type=score --format='value(name)' | sed 's#.*/##')
fi
echo "SITEKEY=$KEY"
T=$(gcloud auth print-access-token)
curl -s -X PATCH -H "Authorization: Bearer $T" -H "x-goog-user-project: $P" -H "Content-Type: application/json" \
  "https://firebaseappcheck.googleapis.com/v1/projects/$P/apps/$APP/recaptchaEnterpriseConfig?updateMask=siteKey,tokenTtl" \
  -d "{\"siteKey\":\"$KEY\",\"tokenTtl\":\"3600s\"}" | python3 -c 'import json,sys;d=json.load(sys.stdin);print("APPCHECK", "ERROR "+d["error"]["message"] if "error" in d else "OK")'
echo APPCHECK_DONE
