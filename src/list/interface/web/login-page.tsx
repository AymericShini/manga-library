import { ArrowLeftIcon, ArrowRightIcon, LogoMark, ShieldIcon } from "./icons.tsx";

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
          <p id="sign-in-help">For the owner. Opens the sign-in page to manage the list.</p>
          <a className="button button-action button-block" href="/sign-in" aria-describedby="sign-in-help">
            Sign in
            <ArrowRightIcon />
          </a>
        </div>
        <p className="login-trust">
          <ShieldIcon />
          Protected by Cloudflare Access
        </p>
      </div>
      <a className="quiet-link" href="/">
        <ArrowLeftIcon />
        Back to the public page
      </a>
    </main>
  );
}
