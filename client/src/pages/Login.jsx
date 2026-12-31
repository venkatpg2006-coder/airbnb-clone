
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("guest");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const login = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      setErr("Please enter email and password.");
      return;
    }

    try {
      setLoading(true);
      setErr("");

      const res = await api.post("/auth/login", {
        email,
        password
      });

      if (res.data.user.role !== role) {
        setErr(
          `This account is registered as a ${
            res.data.user.role === "host" ? "Host" : "Customer"
          }. Please select the correct account type.`
        );
        return;
      }

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      navigate("/");
    } catch (error) {
      setErr(error.response?.data?.message || "Login failed.");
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
          <span className="auth-eyebrow">YOUR NEXT CHAPTER STARTS HERE</span>
          <h1>Welcome back.</h1>
          <p>
            Sign in and find a place that feels like home.
          </p>
        </div>

        <form className="auth-form" onSubmit={login}>
          <label htmlFor="login-role">I want to sign in as</label>

          <select
            id="login-role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          >
            <option value="guest">Customer</option>
            <option value="host">Host</option>
            <option value="admin">Admin</option>
          </select>

          <label htmlFor="login-email">Email address</label>

          <input
            id="login-email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />

          <label htmlFor="login-password">Password</label>

          <input
            id="login-password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />

          {err && <p className="auth-error">{err}</p>}

          <button type="submit" disabled={loading}>
            {loading ? "Signing you in..." : "Sign in to StayNest"}
          </button>
        </form>

        <div className="auth-divider">
          <span>NEW TO STAYNEST?</span>
        </div>

        <div className="auth-footer">
          <p>Create an account to discover beautiful stays.</p>
          <Link to="/register" className="signup-link">
            Create your account →
          </Link>
        </div>

        <Link to="/" className="auth-home-link">
          ← Return to homepage
        </Link>
      </div>
    </div>
  );
}
