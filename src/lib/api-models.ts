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
