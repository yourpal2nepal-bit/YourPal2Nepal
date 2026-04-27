import Link from "next/link";

export default function NotFound() {
  return (
    <section className="section">
      <div className="shell page-intro">
        <p className="eyebrow">404</p>
        <h1>That page could not be found.</h1>
        <p>The route may not exist yet, or the content has moved.</p>
        <Link className="primary-button button-inline" href="/">
          Back home
        </Link>
      </div>
    </section>
  );
}
