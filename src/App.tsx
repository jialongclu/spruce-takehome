import { useState } from "react";
import { createLocalApi, demoInstallers } from "./api/localApi";
import { HostedPage } from "./HostedPage";

/** A tiny router: "/" lists demo installers, "/:slug" is the hosted page. */
export default function App() {
  const [api] = useState(() =>
    createLocalApi({ failLeads: new URLSearchParams(window.location.search).get("simulate") === "fail" }),
  );
  const slug = window.location.pathname.replace(/^\/+|\/+$/g, "");

  if (slug) return <HostedPage slug={slug} api={api} />;

  return (
    <div className="sp-root page">
      <main className="page-message">
        <h1 className="heading-lg">Solar estimator prototype</h1>
        <p className="body-sm muted">Each installer gets a hosted page at their slug. Try one:</p>
        <ul className="demo-links">
          {demoInstallers.map((i) => (
            <li key={i.id}>
              <a className="sp-link" href={`/${i.slug}?source=google`}>
                /{i.slug}?source=google
              </a>{" "}
              <span className="muted">{i.name}</span>
            </li>
          ))}
          <li>
            <a className="sp-link" href="/acme-solar?simulate=fail">
              /acme-solar?simulate=fail
            </a>{" "}
            <span className="muted">quote submit fails, to show the error state</span>
          </li>
          <li>
            <a className="sp-link" href="/not-a-real-installer">
              /not-a-real-installer
            </a>{" "}
            <span className="muted">unknown installer</span>
          </li>
        </ul>
      </main>
    </div>
  );
}
