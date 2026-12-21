import { useState, type ComponentProps } from "react";
import { getErrorMessage } from "../services/api";

type Submit = NonNullable<ComponentProps<"form">["onSubmit"]>;

export function useFormSubmit(submit: (data: FormData) => Promise<void>) {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const onSubmit: Submit = async (event) => {
    event.preventDefault();
    setError("");
    setPending(true);

    try {
      await submit(new FormData(event.currentTarget));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setPending(false);
    }
  };

  return { error, pending, onSubmit };
}
