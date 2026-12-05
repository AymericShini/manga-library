import { ArrowRightIcon, LogoMark } from "./icons.tsx";

export function LoginPage() {
  return (
    <main className="login">
      <div className="login-card">
        <div className="login-brand">
          <LogoMark />
          <h1>Manga Library</h1>
          <p className="login-lead">Track what you read. Share what you choose.</p>
        </div>
        <div className="login-choice">
          <a className="button button-action button-block" href="/sign-in" aria-describedby="sign-in-help">
            Sign in
            <ArrowRightIcon />
          </a>
          <p id="sign-in-help">For members.</p>
        </div>
        <p className="divider">or</p>
        <div className="login-choice">
          <a className="button button-block" href="/sign-up" aria-describedby="join-help">
            Ask to join
          </a>
          <p id="join-help">New here? An admin reviews every request.</p>
        </div>
      </div>
    </main>
  );
}
