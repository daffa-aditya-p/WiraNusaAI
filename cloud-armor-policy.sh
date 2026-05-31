#!/bin/bash
set -euo pipefail

PROJECT_ID=$(gcloud config get-value project)
REGION="asia-southeast2"
POLICY_NAME="wiranusa-armor"
SERVICE_NAME="wiranusa-ai"
NEG_NAME="wiranusa-neg"
BACKEND_SERVICE="wiranusa-backend"
URL_MAP="wiranusa-url-map"
PROXY_NAME="wiranusa-https-proxy"
FORWARDING_RULE="wiranusa-frontend"

# ============================================================
# 1. Create Cloud Armor security policy
# ============================================================
echo "Creating Cloud Armor policy: ${POLICY_NAME}"
gcloud compute security-policies create "${POLICY_NAME}" \
  --description="WiraNusa AI security policy"

# Rule priority 1000: Rate limit /api/analyze to 40 RPM per IP
echo "Adding rate limit rule for /api/analyze (40 RPM per IP)"
gcloud compute security-policies rules create 1000 \
  --security-policy="${POLICY_NAME}" \
  --expression="request.path.matches('/api/analyze')" \
  --action=throttle \
  --rate-limit-threshold-count=40 \
  --rate-limit-threshold-interval-sec=60 \
  --conform-action=allow \
  --exceed-action=deny-429 \
  --enforce-on-key=IP

# Rule priority 2000: Rate limit /_next/static/* to 300 RPM per IP
echo "Adding rate limit rule for /_next/static/* (300 RPM per IP)"
gcloud compute security-policies rules create 2000 \
  --security-policy="${POLICY_NAME}" \
  --expression="request.path.matches('/_next/static/.*')" \
  --action=throttle \
  --rate-limit-threshold-count=300 \
  --rate-limit-threshold-interval-sec=60 \
  --conform-action=allow \
  --exceed-action=deny-429 \
  --enforce-on-key=IP

# Default rule (priority 2147483647): allow — already present by default

# ============================================================
# 2. Create Serverless NEG for Cloud Run
# ============================================================
echo "Creating Serverless NEG: ${NEG_NAME}"
gcloud compute network-endpoint-groups create "${NEG_NAME}" \
  --region="${REGION}" \
  --network-endpoint-type=serverless \
  --cloud-run-service="${SERVICE_NAME}"

# ============================================================
# 3. Create Backend Service and attach NEG + security policy
# ============================================================
echo "Creating Backend Service: ${BACKEND_SERVICE}"
gcloud compute backend-services create "${BACKEND_SERVICE}" \
  --global \
  --load-balancing-scheme=EXTERNAL_MANAGED

echo "Attaching NEG to Backend Service"
gcloud compute backend-services add-backend "${BACKEND_SERVICE}" \
  --global \
  --network-endpoint-group="${NEG_NAME}" \
  --network-endpoint-group-region="${REGION}"

echo "Attaching Cloud Armor policy to Backend Service"
gcloud compute backend-services update "${BACKEND_SERVICE}" \
  --global \
  --security-policy="${POLICY_NAME}"

# ============================================================
# 4. Create URL Map
# ============================================================
echo "Creating URL Map: ${URL_MAP}"
gcloud compute url-maps create "${URL_MAP}" \
  --default-service="${BACKEND_SERVICE}"

# ============================================================
# 5. Create HTTPS Target Proxy (requires SSL certificate)
# ============================================================
echo "Creating HTTPS Target Proxy: ${PROXY_NAME}"
gcloud compute target-https-proxies create "${PROXY_NAME}" \
  --url-map="${URL_MAP}"

# ============================================================
# 6. Create Global Forwarding Rule (Frontend)
# ============================================================
echo "Creating Global Forwarding Rule: ${FORWARDING_RULE}"
gcloud compute forwarding-rules create "${FORWARDING_RULE}" \
  --global \
  --target-https-proxy="${PROXY_NAME}" \
  --ports=443 \
  --load-balancing-scheme=EXTERNAL_MANAGED

echo "============================================================"
echo "Done! Cloud Armor policy '${POLICY_NAME}' applied to '${SERVICE_NAME}'"
echo "============================================================"
