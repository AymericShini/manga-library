import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { LoginPage } from "./login-page.tsx";
import { PublicPage } from "./public-page.tsx";
import { SignInPage } from "./sign-in-page.tsx";
import { SignUpPage } from "./sign-up-page.tsx";
import "./tokens.css";
import "./styles.css";

function pageFor(pathname: string) {
  if (pathname === "/login") return <LoginPage />;
  if (pathname === "/sign-up") return <SignUpPage />;
  if (pathname === "/sign-in") return <SignInPage />;
  return <PublicPage />;
}

const root = document.getElementById("root");
if (!root) throw new Error("The page has no #root element.");
createRoot(root).render(<StrictMode>{pageFor(window.location.pathname)}</StrictMode>);
