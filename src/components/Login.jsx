import { useState } from "react";

function Login({ onLogin, onNavigate, notice }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    const result = onLogin(email, password);

    if (!result.success) {
      setError(result.message);
    }
  }

  return (
    <section className="auth-page">
      <div className="auth-card">
        <p className="eyebrow">WELCOME BACK</p>
        <h1>Login</h1>
        <p className="auth-description">Sign in to your TechStore account.</p>

        {notice && <p className="info-message">{notice}</p>}

        <form onSubmit={handleSubmit} className="auth-form">
          <label htmlFor="login-email">Email</label>
          <input
            id="login-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
          />

          <label htmlFor="login-password">Password</label>
          <input
            id="login-password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter your password"
            autoComplete="current-password"
          />

          <label className="terms-label">
            <input
              type="checkbox"
              checked={showPassword}
              onChange={(event) => setShowPassword(event.target.checked)}
            />
            <span>Show password</span>
          </label>

          {error && <p className="error-message">{error}</p>}

          <button type="submit" className="button button-primary full-width">
            Login
          </button>
        </form>

        <div className="demo-credentials">
          <strong>Demo account</strong>
          <p>Email: demo@techstore.com</p>
          <p>Password: TechStore123</p>
        </div>

        <p className="auth-switch">
          Don't have an account?{" "}
          <button onClick={() => onNavigate("register")}>Register</button>
        </p>
      </div>
    </section>
  );
}

export default Login;
