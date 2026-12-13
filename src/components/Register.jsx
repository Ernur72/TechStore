import { useState } from "react";

function Register({ onRegister, onNavigate }) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess(false);

    if (!fullName.trim() || !email.trim() || !password || !confirmPassword) {
      setError("Please fill in all required fields.");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (!acceptedTerms) {
      setError("Please accept the terms and conditions.");
      return;
    }

    const result = onRegister({
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      password,
    });

    if (!result.success) {
      setError(result.message);
      return;
    }

    setSuccess(true);
    setPassword("");
    setConfirmPassword("");
  }

  return (
    <section className="auth-page">
      <div className="auth-card">
        <p className="eyebrow">JOIN TECHSTORE</p>
        <h1>Create Account</h1>
        <p>Demo only. Use fictional data. Accounts last until refresh.</p>
        <p className="auth-description">
          Register to access your TechStore account.
        </p>

        {success ? (
          <div className="auth-success">
            <h2>Registration successful!</h2>
            <p>Your demo account has been created.</p>

            <button
              className="button button-primary full-width"
              onClick={() => onNavigate("login")}
            >
              Go to Login
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="auth-form">
            <label htmlFor="register-name">Full Name</label>
            <input
              id="register-name"
              type="text"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              placeholder="Enter your full name"
              autoComplete="name"
            />

            <label htmlFor="register-email">Email</label>
            <input
              id="register-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
            />

            <label htmlFor="register-password">Password</label>
            <input
              id="register-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="At least 8 characters"
              autoComplete="new-password"
            />

            <label htmlFor="confirm-password">Confirm Password</label>
            <input
              id="confirm-password"
              type="password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              placeholder="Repeat your password"
              autoComplete="new-password"
            />

            <label className="terms-label">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(event) => setAcceptedTerms(event.target.checked)}
              />
              <span>I accept the terms and conditions.</span>
            </label>

            {error && <p className="error-message">{error}</p>}

            <button type="submit" className="button button-primary full-width">
              Register
            </button>
          </form>
        )}

        {!success && (
          <p className="auth-switch">
            Already have an account?{" "}
            <button onClick={() => onNavigate("login")}>Login</button>
          </p>
        )}
      </div>
    </section>
  );
}

export default Register;
