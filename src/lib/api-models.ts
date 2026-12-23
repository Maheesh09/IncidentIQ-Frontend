/**
 * Friendly names for what the backend sends and accepts.
 * `api-types.ts` is generated: run `npm run gen:api` after a backend change.
 */
import type { components } from "./api-types";

type Schemas = components["schemas"];

export type Me = Schemas["MeResponse"];
export type NewOrganisation = Schemas["CreateOrganisationRequest"];

export type ApiKey = Schemas["APIKeySummary"];
/** Returned once, when the key is created. `api_key` is the raw secret. */
export type CreatedApiKey = Schemas["CreateAPIKeyResponse"];
export type NewApiKey = Schemas["CreateAPIKeyRequest"];

export type OrganisationDetails = Schemas["OrganisationDetailsResponse"];
export type OrganisationUpdate = Schemas["UpdateOrganisationRequest"];

/** The snippets contain "<PROJECT_ID>". */
export type GcpConnectionInfo = Schemas["GcpConnectionInfoResponse"];
export type NewLogSource = Schemas["LogSourceRequest"];
export type LogSourceTest = Schemas["LogSourceTestRequest"];
export type LogSourceTestResult = Schemas["LogSourceTestResponse"];

/** Never contains the token itself. */
export type IngestSettings = Schemas["IngestSettingsResponse"];
/** Returned once, when the token is rotated. `token` is the raw secret. */
export type RotatedIngestToken = Schemas["RotateIngestTokenResponse"];
export type IngestTokenRotation = Schemas["RotateIngestTokenRequest"];

export type InstallGithubUrl = Schemas["InstallUrlResponse"];
export type GithubInstallation = Schemas["InstallationResponse"];
export type GithubInstallations = Schemas["InstallationListResponse"];
export type DisconnectedGithub = Schemas["DisconnectResponse"];
/** What the backend needs to finish an installation. The code works only once. */
export type GithubInstallationProof = Schemas["ConnectInstallationRequest"];

export type IncidentDetails = Schemas["IncidentStatusResponse"];
export type RcaReport = Schemas["RCAReportResponse"];
export type Commit = Schemas["CommitSummary"];
export type Hypothesis = Schemas["HypothesisSchema"];
export type SubmittedFeedback = Schemas["SubmittedFeedback"];
export type HypothesisFeedback = Schemas["FeedbackRequest"];

export type IncidentSummary = Schemas["IncidentSummary"];
export type IncidentStatus = IncidentSummary["status"];
export type IncidentTrigger = IncidentSummary["triggered_by"];
export type IncidentPage = Schemas["IncidentListResponse"];
