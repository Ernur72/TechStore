import "../loader.css";

// Reusable loading indicator: a small spinner + a text label.
// role="status" lets screen readers announce the label politely.
export default function Loader({ label = "Loading…" }) {
  return (
    <div className="loader" role="status">
      <span className="loader-spinner" aria-hidden="true" />
      <span className="loader-text">{label}</span>
    </div>
  );
}