/** Shapes returned by the backend (see models/management_schemas.py there). */

export type Role = "owner" | "member";

export type Organisation = { id: string; name: string };

export type Me = {
  user: { id: string; email: string; email_verified: boolean; role: Role };
  /** null until the user creates an organisation. */
  organisation: Organisation | null;
};

export type ApiKey = {
  id: string;
  name: string;
  key_prefix: string;
  created_at: string;
  last_used_at: string | null;
  is_active: boolean;
};

/** Returned once, when the key is created. `api_key` is the raw secret. */
export type CreatedApiKey = ApiKey & { api_key: string };

/** GET /management/organisations/me */
export type OrganisationDetails = {
  organisation_id: string;
  name: string;
  log_source_type: string | null;
  log_source_auth_mode: string | null;
  log_source_target_project_id: string | null;
  default_github_repo_url: string | null;
};

/** GET /management/gcp/connection-info. The snippets contain "<PROJECT_ID>". */
export type GcpConnectionInfo = {
  service_account_email: string;
  role: string;
  gcloud_command: string;
  terraform_snippet: string;
};

export type LogSourceTestCode =
  | "permission_denied"
  | "project_not_found"
  | "api_disabled"
  | "sa_not_ready"
  | "timeout"
  | "invalid_filter";

/** POST /management/log-source/test. Absent fields are left out of the response. */
export type LogSourceTestResult = {
  ok: boolean;
  sample_count?: number;
  code?: LogSourceTestCode;
  message?: string;
  fix?: string;
};

/** GET /management/ingest. Never contains the token itself. */
export type IngestSettings = {
  ingest_url: string;
  username: string;
  has_token: boolean;
  token_prefix: string | null;
  created_at: string | null;
  last_used_at: string | null;
};

/** Returned once, when the token is rotated. `token` is the raw secret. */
export type RotatedIngestToken = {
  token: string;
  token_prefix: string;
  created_at: string;
  /** null when the previous token was revoked at once. */
  previous_token_valid_until: string | null;
  ingest_url: string;
  username: string;
  gcloud_command: string;
};

export type GithubInstallation = {
  installation_id: number;
  account_login: string;
  account_type: string;
  repository_selection: "all" | "selected";
  suspended: boolean;
  created_at: string;
  manage_url: string;
};
