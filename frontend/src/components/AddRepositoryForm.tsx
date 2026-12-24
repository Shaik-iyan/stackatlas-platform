
import { useFormSubmit } from "../hooks/useFormSubmit";
import { parseRepositoryUrl } from "../utils/parseRepositoryUrl";
const form = useFormSubmit(async (data) => {
  const repository = parseRepositoryUrl(String(data.get("url")));
  setUrlError(
    repository ? "" : "Enter a repository URL like https://github.com/owner/repo"
  );
  if (!repository) return;

  await create.mutateAsync({
    ...repository,
    defaultBranch: String(data.get("defaultBranch")).trim() || "main",
    description: String(data.get("description")).trim() || null,
  });
  formRef.current?.reset();
});