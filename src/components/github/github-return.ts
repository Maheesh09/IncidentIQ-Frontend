/** What the backend needs to finish an installation. The code works only once. */
export type InstallationProof = { code: string; installation_id: number; state: string };

export type GithubReturn =
  { status: "confirm"; proof: InstallationProof } | { status: "error"; message: string };

const CONNECT_AGAIN = "GitHub could not be connected. Please connect again.";

const REASONS: Readonly<Record<string, string>> = {
  invalid_state: "The connection request expired. Please connect again.",
  cancelled: "The GitHub installation was cancelled.",
  approval_required:
    "A GitHub organisation owner must approve the installation first. Connect again after that.",
};

function readProof(hash: string): InstallationProof | null {
  const params = new URLSearchParams(hash.replace(/^#/, ""));
  const code = params.get("code");
  const state = params.get("state");
  const installationId = Number(params.get("installation_id"));

  if (!code || !state || !Number.isSafeInteger(installationId) || installationId <= 0) return null;
  return { code, state, installation_id: installationId };
}

/** Reads the address GitHub sent the user back to. Null on an ordinary visit. */
export function parseGithubReturn(search: string, hash: string): GithubReturn | null {
  const params = new URLSearchParams(search);

  switch (params.get("github")) {
    case "confirm": {
      const proof = readProof(hash);
      return proof ? { status: "confirm", proof } : { status: "error", message: CONNECT_AGAIN };
    }
    case "error":
      return { status: "error", message: REASONS[params.get("reason") ?? ""] ?? CONNECT_AGAIN };
    default:
      return null;
  }
}
