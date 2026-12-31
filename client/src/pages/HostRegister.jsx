
import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";

export default function HostRegister() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    otp: ""
  });

  const [message, setMessage] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [sendingOTP, setSendingOTP] = useState(false);
  const [registering, setRegistering] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "email" ? { otp: "" } : {})
    }));

    if (name === "email") {
      setOtpSent(false);
      setMessage("");
    }
  };

  const sendOTP = async () => {
    if (!form.email.trim()) {
      setMessage("Please enter your authorized email first.");
      return;
    }

    try {
      setSendingOTP(true);
      setMessage("");

      const response = await api.post(
        "/host-registration/send-otp",
        { email: form.email.trim() }
      );

      setOtpSent(true);
      setMessage(response.data.message || "OTP sent successfully.");
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to send OTP."
      );
    } finally {
      setSendingOTP(false);
    }
  };

  const registerHost = async (e) => {
    e.preventDefault();

    if (!otpSent) {
      setMessage("Please verify your email using OTP first.");
      return;
    }

    try {
      setRegistering(true);
      setMessage("");

      const response = await api.post(
        "/host-registration/register",
        {
          ...form,
          email: form.email.trim(),
          otp: form.otp.trim()
        }
      );

      setMessage(response.data.message || "Host account created successfully.");

      setForm({
        name: "",
        email: "",
        password: "",
        otp: ""
      });

      setOtpSent(false);
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Registration failed."
      );
    } finally {
      setRegistering(false);
    }
  };

  return (
    <div className="host-register-dashboard-page">

      <header className="host-register-topbar">
        <Link to="/" className="host-register-logo">
          StayNest<span>.</span>
        </Link>

        <Link to="/" className="host-register-home-link">
          ← Back to Home
        </Link>
      </header>

      <main className="host-register-main">

        <section className="host-register-dashboard-hero">
          <div>
            <p className="host-register-eyebrow">
              STAYNEST HOST COMMUNITY
            </p>

            <h1>
              Begin your hosting
              <br />
              <span>journey with us.</span>
            </h1>

            <p className="host-register-hero-description">
              Create your host account and turn your property
              into a welcoming destination for travellers.
            </p>
          </div>

          <div className="host-register-hero-mark">
            <span>✦</span>
            <p>HOST</p>
            <p>WITH PURPOSE</p>
          </div>
        </section>

        <section className="host-register-content">

          <div className="host-register-intro">
            <p className="host-register-section-label">
              YOUR HOSTING ACCOUNT
            </p>

            <h2>Welcome to the host community</h2>

            <p>
              Complete the details below to create your account.
              Your email must be authorized by the StayNest Admin.
            </p>

            <div className="host-register-steps">
              <div className="host-register-step">
                <span>01</span>
                <div>
                  <h3>Authorized access</h3>
                  <p>Use the email address approved by the admin.</p>
                </div>
              </div>

              <div className="host-register-step">
                <span>02</span>
                <div>
                  <h3>Email verification</h3>
                  <p>Verify your email with the OTP sent to you.</p>
                </div>
              </div>

              <div className="host-register-step">
                <span>03</span>
                <div>
                  <h3>Create your account</h3>
                  <p>Set your password and start hosting on StayNest.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="host-register-form-card">

            <div className="host-register-form-heading">
              <p>HOST REGISTRATION</p>
              <h2>Create your account</h2>
              <span>Enter your details to get started.</span>
            </div>

            <form onSubmit={registerHost}>

              <div className="host-register-input-group">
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

              <div className="host-register-input-group">
                <label htmlFor="hostEmail">Authorized Email</label>
                <div className="host-register-email-row">
                  <input
                    id="hostEmail"
                    name="email"
                    type="email"
                    placeholder="Enter your authorized email"
                    value={form.email}
                    onChange={handleChange}
                    required
                  />

                  <button
                    type="button"
                    onClick={sendOTP}
                    disabled={sendingOTP || !form.email.trim()}
                    className="host-register-otp-button"
                  >
                    {sendingOTP
                      ? "Sending..."
                      : otpSent
                        ? "Resend OTP"
                        : "Send OTP"}
                  </button>
                </div>
              </div>

              {otpSent && (
                <div className="host-register-input-group">
                  <label htmlFor="hostOTP">Email Verification OTP</label>
                  <input
                    id="hostOTP"
                    name="otp"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="Enter 6-digit OTP"
                    value={form.otp}
                    onChange={handleChange}
                    required
                  />
                  <small>Enter the 6-digit code sent to your email.</small>
                </div>
              )}

              <div className="host-register-input-group">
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
                disabled={registering || !otpSent}
                className="host-register-create-button"
              >
                {registering ? "Creating Account..." : "Create Host Account"}
                <span>→</span>
              </button>

            </form>

            {message && (
              <div className="host-register-feedback">
                {message}
              </div>
            )}

            <div className="host-register-signin">
              Already have an account? <Link to="/login">Sign in</Link>
            </div>

          </div>
        </section>

      </main>

      <footer className="host-register-dashboard-footer">
        <span>StayNest.</span>
        <p>Thoughtfully hosted. Beautifully experienced.</p>
      </footer>

    </div>
  );
}
