import type { RepositoryProvider } from "../types/api";

const PROVIDERS: Record<string, RepositoryProvider> = {
  "github.com": "GITHUB",
  "gitlab.com": "GITLAB",
  "bitbucket.org": "BITBUCKET",
};

export type ParsedRepositoryUrl = {
  provider: RepositoryProvider;
  fullName: string;
  name: string;
  url: string;
};

export function parseRepositoryUrl(input: string): ParsedRepositoryUrl | null {
  let parsed: URL;

  try {
    parsed = new URL(input.trim());
  } catch {
    return null;
  }

  if (
    (parsed.protocol !== "https:" && parsed.protocol !== "http:") ||
    parsed.username ||
    parsed.password
  ) {
    return null;
  }

  const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
  const provider = PROVIDERS[host] ?? "OTHER";

  // GitLab supports nested groups; GitHub and Bitbucket use owner/repository.
  const path = parsed.pathname.split("/-/")[0];
  let parts = path.split("/").filter(Boolean);

  if (provider === "GITHUB" || provider === "BITBUCKET") {
    parts = parts.slice(0, 2);
  }

  if (parts.length < 2) return null;

  const lastPart = parts[parts.length - 1];
  parts[parts.length - 1] = lastPart.replace(/\.git$/i, "");

  if (!parts[parts.length - 1]) return null;

  const fullName = parts.join("/");

  return {
    provider,
    fullName,
    name: parts[parts.length - 1],
    // Rebuild the canonical URL so query strings and fragments are not stored.
    url: `${parsed.origin}/${fullName}`,
  };
}
