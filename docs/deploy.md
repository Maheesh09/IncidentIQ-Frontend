# Deploying the frontend

Merging to `master` runs `.github/workflows/deploy.yml`. It builds the container image, scans it, and deploys it to the Cloud Run service `incidentiq-web` in `incidentiq-prod`.

The steps below are done once, before the first deploy. Run the commands in Cloud Shell.

## 1. Variables

```bash
export PROJECT=incidentiq-prod
export REGION=us-central1
export SERVICE=incidentiq-web
export WEB_SA="incidentiq-web@${PROJECT}.iam.gserviceaccount.com"
export PROJECT_NUMBER=$(gcloud projects describe "$PROJECT" --format='value(projectNumber)')

# The account in the backend repository's WIF_SERVICE_ACCOUNT secret.
export DEPLOYER_SA="<deployer>@${PROJECT}.iam.gserviceaccount.com"
```

## 2. An account without permissions for the service

The frontend calls no Google Cloud API. With its own account and no roles, a break-in cannot reach the database or the secrets.

```bash
gcloud iam service-accounts create incidentiq-web --project "$PROJECT" \
  --display-name "IncidentIQ frontend runtime"

gcloud iam service-accounts add-iam-policy-binding "$WEB_SA" --project "$PROJECT" \
  --member "serviceAccount:${DEPLOYER_SA}" --role roles/iam.serviceAccountUser
```

The second command lets the deployer start the service as this account.

## 3. Let this repository deploy

Find the pool and the provider that the backend uses, and look at the provider's condition:

```bash
gcloud iam workload-identity-pools list --location global --project "$PROJECT"
gcloud iam workload-identity-pools providers list --location global --project "$PROJECT" \
  --workload-identity-pool "<pool>" --format 'yaml(name,attributeMapping,attributeCondition)'
```

If the condition names only `Maheesh09/IncidentIQ`, allow this repository too, but only its `master` branch. Keep whatever else the condition already checks:

```bash
gcloud iam workload-identity-pools providers update-oidc "<provider>" \
  --location global --project "$PROJECT" --workload-identity-pool "<pool>" \
  --attribute-condition "assertion.repository == 'Maheesh09/IncidentIQ' || (assertion.repository == 'Maheesh09/IncidentIQ-Frontend' && assertion.ref == 'refs/heads/master')"
```

Then let it use the deployer account. This needs `attribute.repository` in the mapping shown above:

```bash
gcloud iam service-accounts add-iam-policy-binding "$DEPLOYER_SA" --project "$PROJECT" \
  --role roles/iam.workloadIdentityUser \
  --member "principalSet://iam.googleapis.com/projects/${PROJECT_NUMBER}/locations/global/workloadIdentityPools/<pool>/attribute.repository/Maheesh09/IncidentIQ-Frontend"
```

## 4. GitHub settings

In this repository, open Settings > Secrets and variables > Actions.

| Kind     | Name                  | Value                                                                    |
| -------- | --------------------- | ------------------------------------------------------------------------ |
| Secret   | `WIF_PROVIDER`        | Same as in the backend repository                                        |
| Secret   | `WIF_SERVICE_ACCOUNT` | Same as in the backend repository                                        |
| Variable | `VITE_API_BASE_URL`   | The backend's URL, `https://incidentiq-384221529062.us-central1.run.app` |

The four `VITE_FIREBASE_*` variables already exist.

## 5. First deploy

Merge to `master` and wait for the workflow. Cloud Run refuses visitors until you make the service public:

```bash
gcloud run services add-iam-policy-binding "$SERVICE" --project "$PROJECT" --region "$REGION" \
  --member allUsers --role roles/run.invoker

gcloud run services describe "$SERVICE" --project "$PROJECT" --region "$REGION" \
  --format 'value(status.url)'
```

The last command prints the address of the site.

## 6. Connect the site to Firebase and the backend

1. Firebase console > Authentication > Settings > Authorized domains: add the site's host name. Without it, Google sign-in fails.
2. Tell the backend about the site. The first value lets the browser call the API. The second is where GitHub sends users back to.

```bash
export SITE="https://<address from step 5>"
gcloud run services update incidentiq --project "$PROJECT" --region "$REGION" \
  --update-env-vars "^|^CORS_ALLOWED_ORIGINS=[\"${SITE}\"]|FRONTEND_BASE_URL=${SITE}"
```

## 7. Custom domain (optional)

Map the domain to the service in Cloud Run, then repeat step 6 with the new address. Keep the old address in `CORS_ALLOWED_ORIGINS` until nobody uses it.

## Going back to an earlier version

```bash
gcloud run revisions list --service "$SERVICE" --project "$PROJECT" --region "$REGION"
gcloud run services update-traffic "$SERVICE" --project "$PROJECT" --region "$REGION" \
  --to-revisions "<revision>=100"
```

After a rollback, new deploys get no traffic until you run `update-traffic` with `--to-latest`.
