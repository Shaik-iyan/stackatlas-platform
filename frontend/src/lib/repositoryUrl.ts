const PROVIDERS: Record<string, RepositoryProvider> = {
  "github.com": "GITHUB",
  "gitlab.com": "GITLAB",
  "bitbucket.org": "BITBUCKET",
};

export function parseRepositoryUrl(input: string) {
  let parsed: URL;
  try {
    parsed = new URL(input.trim());
  } catch {
    return null;
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;

  const host = parsed.hostname.replace(/^www\./, "");
  const provider = PROVIDERS[host] ?? "OTHER";

  // GitLab puts pages like /-/tree/main after the repository path.
  let parts = parsed.pathname.split("/-/")[0].split("/").filter(Boolean);
  // GitHub and Bitbucket paths are always owner/repo; GitLab allows subgroups.
  if (provider === "GITHUB" || provider === "BITBUCKET") parts = parts.slice(0, 2);
  if (parts.length < 2) return null;

  const fullName = parts.join("/").replace(/\.git$/, "");
  return {
    provider,
    fullName,
    name: fullName.slice(fullName.lastIndexOf("/") + 1),
    // Rebuilt from origin + path, so tokens and ?query strings are dropped.
    url: `${parsed.origin}/${fullName}`,
  };
}