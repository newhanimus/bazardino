#!/usr/bin/env bash
# One-time: attach bazardino.com and www.bazardino.com to Firebase Hosting, then print the DNS records to add.
P=bazardino-6d1c4
API=https://firebasehosting.googleapis.com/v1beta1/projects/$P/sites/$P/customDomains
T=$(gcloud auth print-access-token)
H=(-H "Authorization: Bearer $T" -H "x-goog-user-project: $P" -H "Content-Type: application/json")
curl -s -X POST "${H[@]}" "$API?customDomainId=bazardino.com" -d '{}' >/dev/null
curl -s -X POST "${H[@]}" "$API?customDomainId=www.bazardino.com" -d '{"redirectTarget":"bazardino.com"}' >/dev/null
sleep 20
for d in bazardino.com www.bazardino.com; do
  echo "=== $d"
  curl -s "${H[@]}" "$API/$d" | python3 -c '
import json,sys
d=json.load(sys.stdin)
if "error" in d: print("ERROR", d["error"].get("message")); sys.exit()
print("state:", d.get("hostState"), d.get("ownershipState"), d.get("certState"))
for s in ("requiredDnsUpdates",):
  u=d.get(s,{})
  for kind in ("desired","discovered"):
    for rs in u.get(kind,[]) if kind=="desired" else []:
      for r in rs.get("records",[]):
        print("ADD", r.get("type"), rs.get("domainName"), r.get("rdata"))
'
done
echo DOMAIN_DONE
