import { ArrowLeftIcon, LogoMark } from "./icons.tsx";

export function SignInPage() {
  return (
    <main className="login">
      <div className="login-card">
        <div className="login-brand">
          <LogoMark />
          <h1>Sign-in opens soon.</h1>
          <p className="login-lead">Members cannot sign in yet. You can already ask to join.</p>
        </div>
        <a className="button button-action button-block" href="/sign-up">
          Ask to join
        </a>
      </div>
      <a className="quiet-link" href="/login">
        <ArrowLeftIcon />
        Back to the login page
      </a>
    </main>
  );
}
