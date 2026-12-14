import { Link, useLocation, useNavigate } from "react-router-dom";
import "../notfound.css";

export default function NotFound() {
  const navigate = useNavigate();
  const { pathname, key } = useLocation();

  // React Router gives the very first page of a session the key "default".
  // In that case (URL opened directly) there is nothing to go back to,
  // so the "Go back" button is hidden.
  const canGoBack = key !== "default";

  return (
    <section className="not-found" aria-labelledby="not-found-title">
      <p className="not-found-code" aria-hidden="true">
        404
      </p>
      <h1 id="not-found-title">Page not found</h1>
      <p className="not-found-text">
        We could not find <code>{pathname}</code>. The link may be broken or the
        page may have been moved.
      </p>

      <div className="not-found-actions">
        <Link
          to="/"
          className="button button-primary"
          aria-label="Back to home page"
        >
          Back to home
        </Link>

        {canGoBack && (
          <button
            type="button"
            className="button button-outline"
            onClick={() => navigate(-1)}
            aria-label="Go back to the previous page"
          >
            Go back
          </button>
        )}
      </div>
    </section>
  );
}