
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");

    if (password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/register", {
        name,
        email,
        password
      });

      if (response.data.token) {
        localStorage.setItem("token", response.data.token);
        localStorage.setItem("user", JSON.stringify(response.data.user));

        navigate("/");
      } else {
        navigate("/login");
      }

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">

        <Link to="/" className="auth-brand">
          <span className="auth-brand-mark">S</span>
          <span>StayNest</span>
        </Link>

        <div className="auth-heading">
          <span className="auth-eyebrow">
            YOUR JOURNEY BEGINS HERE
          </span>

          <h1>Create your account.</h1>

          <p>
            Discover beautiful destinations and unforgettable stays.
          </p>
        </div>

        <form className="auth-form" onSubmit={handleRegister}>

          <label htmlFor="register-name">
            Full name
          </label>

          <input
            id="register-name"
            type="text"
            placeholder="Enter your full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
            required
          />

          <label htmlFor="register-email">
            Email address
          </label>

          <input
            id="register-email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />

          <label htmlFor="register-password">
            Create password
          </label>

          <input
            id="register-password"
            type="password"
            placeholder="At least 6 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            minLength={6}
            required
          />

          <p className="register-note">
            New accounts are registered as Customer accounts.
          </p>

          {error && (
            <p className="auth-error">{error}</p>
          )}

          <button type="submit" disabled={loading}>
            {loading ? "Creating your account..." : "Create account"}
          </button>

        </form>

        <div className="auth-divider">
          <span>ALREADY A MEMBER?</span>
        </div>

        <div className="auth-footer">
          <p>Welcome back! Continue your journey.</p>

          <Link to="/login" className="signup-link">
            Sign in to your account →
          </Link>
        </div>

        <Link to="/" className="auth-home-link">
          ← Return to homepage
        </Link>

      </div>
    </div>
  );
}
