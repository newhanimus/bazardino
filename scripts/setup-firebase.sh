#!/usr/bin/env bash
# One-time setup, run in Google Cloud Shell: lets GitHub Actions deploy Bazardino to
# Firebase Hosting with no key file (Workload Identity Federation).
set -u
P=bazardino-6d1c4
R=newhanimus/bazardino
SA=github-deploy@$P.iam.gserviceaccount.com

gcloud services enable iamcredentials.googleapis.com sts.googleapis.com firebasehosting.googleapis.com iam.googleapis.com --project "$P"
gcloud iam service-accounts describe "$SA" --project "$P" >/dev/null 2>&1 || \
  gcloud iam service-accounts create github-deploy --display-name="GitHub deploy (Bazardino)" --project "$P"
sleep 5
for r in roles/firebasehosting.admin roles/firebase.viewer roles/serviceusage.serviceUsageConsumer roles/serviceusage.apiKeysViewer; do
  gcloud projects add-iam-policy-binding "$P" --member="serviceAccount:$SA" --role="$r" --condition=None --quiet >/dev/null && echo "OK $r"
done
gcloud iam workload-identity-pools describe github --location=global --project "$P" >/dev/null 2>&1 || \
  gcloud iam workload-identity-pools create github --location=global --display-name=GitHub --project "$P"
gcloud iam workload-identity-pools providers describe github --location=global --workload-identity-pool=github --project "$P" >/dev/null 2>&1 || \
  gcloud iam workload-identity-pools providers create-oidc github --location=global --workload-identity-pool=github \
    --issuer-uri=https://token.actions.githubusercontent.com \
    --attribute-mapping='google.subject=assertion.sub,attribute.repository=assertion.repository' \
    --attribute-condition="assertion.repository=='$R'" --project "$P"
N=$(gcloud projects describe "$P" --format='value(projectNumber)')
gcloud iam service-accounts add-iam-policy-binding "$SA" --role=roles/iam.workloadIdentityUser \
  --member="principalSet://iam.googleapis.com/projects/$N/locations/global/workloadIdentityPools/github/attribute.repository/$R" \
  --project "$P" --quiet >/dev/null && echo BIND_OK
echo "PROVIDER=projects/$N/locations/global/workloadIdentityPools/github/providers/github"
echo SETUP_DONE
