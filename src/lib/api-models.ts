/** Shapes returned by the backend (see models/management_schemas.py there). */

export type Role = "owner" | "member";

export type Organisation = { id: string; name: string };

export type Me = {
  user: { id: string; email: string; email_verified: boolean; role: Role };
  /** null until the user creates an organisation. */
  organisation: Organisation | null;
};
