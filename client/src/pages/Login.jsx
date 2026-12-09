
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

      // Verify selected account type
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
        <div className="auth-icon">🏡</div>

        <h1>Welcome back!</h1>

        <p className="auth-subtitle">
          Sign in to discover your next beautiful stay.
        </p>

        <form className="auth-form" onSubmit={login}>

          <label>Login as</label>

          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
          >
            <option value="guest">Customer</option>
            <option value="host">Host</option>
            <option value="admin">Admin</option>
          </select>

          <label>Email address</label>

          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Password</label>

          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {err && <p className="auth-error">{err}</p>}

          <button type="submit" disabled={loading}>
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <div className="auth-footer">
          <p>New to Airbnb?</p>

          <Link to="/register" className="signup-link">
            Create a new account
          </Link>
        </div>

        <Link to="/" className="auth-home-link">
          ← Back to home
        </Link>
      </div>
    </div>
  );
}
