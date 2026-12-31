
import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";

function HostRegister() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: ""
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const registerHost = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setMessage("");

      const response = await api.post(
        "/host-registration/register",
        form
      );

      setMessage(response.data.message);

      setForm({
        name: "",
        email: "",
        password: ""
      });

    } catch (error) {
      setMessage(
        error.response?.data?.message || "Registration failed."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="host-register-page">

      <header className="host-register-nav">
        <Link to="/" className="host-register-brand">
          StayNest<span>.</span>
        </Link>

        <Link to="/" className="host-register-back">
          ← Back to Home
        </Link>
      </header>

      <main className="host-register-layout">

        <section className="host-register-story">
          <p className="host-register-eyebrow">
            YOUR SPACE. YOUR STORY.
          </p>

          <h1>
            Open your doors
            <br />
            to <span>new journeys.</span>
          </h1>

          <p className="host-register-description">
            Turn your beautiful space into someone's favourite
            destination. Join StayNest and begin your hosting journey.
          </p>

          <div className="host-register-benefits">

            <div className="host-benefit">
              <span>01</span>
              <div>
                <h3>Share your space</h3>
                <p>Welcome travellers into a place they can call home.</p>
              </div>
            </div>

            <div className="host-benefit">
              <span>02</span>
              <div>
                <h3>Manage your stays</h3>
                <p>Keep track of guest reservations and your properties.</p>
              </div>
            </div>

            <div className="host-benefit">
              <span>03</span>
              <div>
                <h3>Grow your hosting journey</h3>
                <p>Create meaningful stays and memorable experiences.</p>
              </div>
            </div>

          </div>

          <div className="host-register-note">
            <span>✦</span>
            Host registration requires an email authorized by StayNest Admin.
          </div>
        </section>

        <section className="host-register-card">

          <div className="host-register-card-heading">
            <p className="host-register-card-eyebrow">
              BECOME A HOST
            </p>

            <h2>Create your account</h2>

            <p>
              Complete the details below to register your host account.
            </p>
          </div>

          <form onSubmit={registerHost} className="host-register-form">

            <div className="host-register-field">
              <label htmlFor="hostName">Full Name</label>
              <input
                id="hostName"
                name="name"
                type="text"
                placeholder="Enter your full name"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="host-register-field">
              <label htmlFor="hostEmail">Authorized Email</label>
              <input
                id="hostEmail"
                name="email"
                type="email"
                placeholder="Enter your authorized email"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="host-register-field">
              <label htmlFor="hostPassword">Create Password</label>
              <input
                id="hostPassword"
                name="password"
                type="password"
                placeholder="Minimum 8 characters"
                value={form.password}
                onChange={handleChange}
                minLength={8}
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="host-register-submit"
            >
              {loading ? "Creating Account..." : "Create Host Account"}
              <span>→</span>
            </button>

          </form>

          {message && (
            <div className="host-register-message">
              {message}
            </div>
          )}

          <div className="host-register-footer">
            Already have an account? <Link to="/login">Sign in</Link>
          </div>

        </section>

      </main>

      <footer className="host-register-bottom">
        <span>StayNest.</span>
        <p>Thoughtfully hosted. Beautifully experienced.</p>
      </footer>

    </div>
  );
}

export default HostRegister;
