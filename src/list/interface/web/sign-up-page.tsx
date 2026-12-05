import { useEffect, useRef, useState, type FormEvent } from "react";
import { AlertIcon, ArrowLeftIcon, ArrowRightIcon, CheckIcon, LogoMark } from "./icons.tsx";

type Field = "email" | "displayName" | "note";
type Problem = "missing" | "invalid";
type Errors = Partial<Record<Field, Problem>>;
type State =
  | { readonly kind: "editing"; readonly failure?: "connection" | "server" }
  | { readonly kind: "sending" }
  | { readonly kind: "sent" };

const fields: readonly Field[] = ["email", "displayName", "note"];
const required: readonly Field[] = ["email", "displayName"];
const labels: Record<Field, string> = { email: "Email", displayName: "Display name", note: "Note for the admin" };
const errorText: Record<Problem, Record<Field, string>> = {
  missing: {
    email: "Error: Enter your email.",
    displayName: "Error: Enter a display name.",
    note: "",
  },
  invalid: {
    email: "Error: Enter a valid email, such as name@example.com.",
    displayName: "Error: Enter a display name of up to 40 characters.",
    note: "Error: Use 280 characters or fewer in the note.",
  },
};
const failureText = {
  connection: "Error: Your request could not be sent. Check your connection, then try again.",
  server: "Error: Your request could not be saved. Try again in a few minutes.",
};

function isField(value: unknown): value is Field {
  return typeof value === "string" && (fields as readonly string[]).includes(value);
}

export function SignUpPage() {
  const [state, setState] = useState<State>({ kind: "editing" });
  const [errors, setErrors] = useState<Errors>({});
  const [note, setNote] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const inputs = useRef<Partial<Record<Field, HTMLInputElement | HTMLTextAreaElement | null>>>({});
  const focusFirstError = useRef(false);
  const announceTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const sentHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!focusFirstError.current) return;
    focusFirstError.current = false;
    const first = fields.find((field) => errors[field]);
    if (first) inputs.current[first]?.focus();
  }, [errors]);

  useEffect(() => {
    if (state.kind === "sent") sentHeading.current?.focus();
  }, [state.kind]);

  useEffect(() => () => clearTimeout(announceTimer.current), []);

  const isEmpty = (field: Field) => (inputs.current[field]?.value.trim() ?? "") === "";

  function showErrors(next: Errors) {
    focusFirstError.current = true;
    setErrors(next);
  }

  function leave(field: Field) {
    if (!required.includes(field) || !isEmpty(field) || errors[field] === "missing") return;
    setErrors((current) => ({ ...current, [field]: "missing" }));
    clearTimeout(announceTimer.current);
    setAnnouncement("");
    announceTimer.current = setTimeout(() => setAnnouncement(`${labels[field]}: ${errorText.missing[field]}`), 500);
  }

  function edit(field: Field) {
    if (errors[field] !== "missing" || isEmpty(field)) return;
    setErrors(({ [field]: _fixed, ...rest }) => rest);
    clearTimeout(announceTimer.current);
    setAnnouncement((current) => (current.startsWith(`${labels[field]}:`) ? "" : current));
  }

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const missing = required.filter(isEmpty);
    if (missing.length > 0) {
      const next: Errors = { ...errors };
      for (const field of missing) next[field] = "missing";
      return showErrors(next);
    }
    const form = new FormData(event.currentTarget);
    setState({ kind: "sending" });
    let response: Response;
    try {
      response = await fetch("/api/sign-up", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email: form.get("email"),
          displayName: form.get("displayName"),
          note: form.get("note"),
        }),
      });
    } catch {
      return setState({ kind: "editing", failure: "connection" });
    }
    if (response.status === 202) return setState({ kind: "sent" });
    if (response.status === 400) {
      const body = (await response.json().catch(() => ({}))) as { errors?: unknown };
      const invalid = Array.isArray(body.errors) ? body.errors.filter(isField) : [];
      if (invalid.length > 0) {
        setState({ kind: "editing" });
        return showErrors(Object.fromEntries(invalid.map((field) => [field, "invalid"])));
      }
    }
    setState({ kind: "editing", failure: "server" });
  }

  if (state.kind === "sent") {
    return (
      <main className="login">
        <div className="login-card" role="status">
          <div className="login-brand">
            <span className="state-icon state-icon-done">
              <CheckIcon />
            </span>
            <h1 ref={sentHeading} tabIndex={-1}>
              Request sent
            </h1>
            <p className="login-lead">
              Thank you. An admin will review your request. You do not need to send it again.
            </p>
          </div>
          <a className="button button-block" href="/login">
            Back to the login page
          </a>
        </div>
      </main>
    );
  }

  const describedBy = (field: Field, help?: string) =>
    [help, errors[field] ? `${field}-error` : undefined].filter(Boolean).join(" ") || undefined;
  const fieldError = (field: Field) => {
    const problem = errors[field];
    return problem ? (
      <p className="field-error" id={`${field}-error`}>
        {errorText[problem][field]}
      </p>
    ) : null;
  };
  const fieldProps = (field: Field) => ({
    ref: (element: HTMLInputElement | HTMLTextAreaElement | null) => {
      inputs.current[field] = element;
    },
    id: field,
    name: field,
    onBlur: () => leave(field),
    onInput: () => edit(field),
    "aria-invalid": errors[field] ? true : false,
  });

  return (
    <main className="login">
      <div className="login-card">
        <div className="login-brand">
          <LogoMark />
          <h1>Ask to join</h1>
          <p className="login-lead">
            Members keep their own manga list and share readings with each other. An admin reviews every request.
          </p>
        </div>
        {state.kind === "editing" && state.failure && (
          <div className="notice" role="alert">
            <AlertIcon />
            <p>{failureText[state.failure]}</p>
          </div>
        )}
        <form className="form" noValidate onSubmit={(event) => void send(event)}>
          <div className="field">
            <label htmlFor="email">
              Email <span className="required">(required)</span>
            </label>
            <input
              {...fieldProps("email")}
              type="email"
              autoComplete="email"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              required
              aria-describedby={describedBy("email")}
            />
            {fieldError("email")}
          </div>
          <div className="field">
            <label htmlFor="displayName">
              Display name <span className="required">(required)</span>
            </label>
            <input
              {...fieldProps("displayName")}
              type="text"
              autoComplete="nickname"
              required
              aria-describedby={describedBy("displayName", "displayName-help")}
            />
            <p className="field-help" id="displayName-help">
              Other members see this name, not your email. Up to 40 characters.
            </p>
            {fieldError("displayName")}
          </div>
          <div className="field">
            <label htmlFor="note">Note for the admin (optional)</label>
            <textarea
              {...fieldProps("note")}
              rows={3}
              value={note}
              onChange={(event) => setNote(event.target.value)}
              aria-describedby={describedBy("note", "note-count")}
            />
            <p className="field-help" id="note-count">
              {[...note].length} of 280 characters
            </p>
            {fieldError("note")}
          </div>
          <p className="field-help">We keep your email, display name and note only to review your request.</p>
          <button type="submit" className="button-action button-block" disabled={state.kind === "sending"}>
            {state.kind === "sending" ? "Sending…" : "Send request"}
            {state.kind !== "sending" && <ArrowRightIcon />}
          </button>
        </form>
        <p className="visually-hidden" aria-live="polite">
          {announcement}
        </p>
      </div>
      <a className="quiet-link" href="/login">
        <ArrowLeftIcon />
        Back to the login page
      </a>
    </main>
  );
}
