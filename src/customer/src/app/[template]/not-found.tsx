import { homePage } from "@/frontend/content/pages";

// What an address that isn't a page shows, in the live template's look (missing/page.tsx)
export default function NotFound() {
  return (
    <main id="top" data-page="not-found">
      <section>
        <div className="wrap">
          <h1 className="h2">Page not found</h1>
          <p className="lead">There’s nothing at this address.</p>
          <p className="lead">
            <a className="btn primary" href={homePage.path}>
              Back to home
            </a>
          </p>
        </div>
      </section>
    </main>
  );
}
