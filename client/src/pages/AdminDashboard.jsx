
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";

function AdminDashboard() {
  const [email, setEmail] = useState("");
  const [hosts, setHosts] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [revokingId, setRevokingId] = useState("");

  const token = localStorage.getItem("token");

  const authConfig = {
    headers: {
      Authorization: `Bearer ${token}`
    }
  };

  const loadHosts = async () => {
    try {
      const response = await api.get(
        "/admin/host-emails",
        authConfig
      );

      setHosts(
        Array.isArray(response.data)
          ? response.data
          : response.data.hosts || []
      );
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Unable to load host emails. Please log in as Admin."
      );
    } finally {
      setPageLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      loadHosts();
    } else {
      setMessage("Please log in as Admin first.");
      setPageLoading(false);
    }
  }, []);

  const addHost = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setMessage("");

      const response = await api.post(
        "/admin/host-emails",
        { email },
        authConfig
      );

      setMessage(
        response.data.message || "Host email added successfully."
      );

      setEmail("");
      await loadHosts();
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Unable to add host email."
      );
    } finally {
      setLoading(false);
    }
  };

  const revokeHost = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to revoke this host authorization?"
    );

    if (!confirmed) return;

    try {
      setMessage("");
      setRevokingId(id);

      const response = await api.delete(
        `/admin/host-emails/${id}`,
        authConfig
      );

      setMessage(
        response.data.message || "Authorization revoked."
      );

      await loadHosts();
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Unable to revoke authorization."
      );
    } finally {
      setRevokingId("");
    }
  };

  const authorizedCount = hosts.filter(
    (host) => host.status === "authorized"
  ).length;

  const claimedCount = hosts.filter(
    (host) => host.status === "claimed"
  ).length;

  const revokedCount = hosts.filter(
    (host) => host.status === "revoked"
  ).length;

  const getStatusClass = (status) => {
    if (status === "authorized") return "admin-status-authorized";
    if (status === "claimed") return "admin-status-claimed";
    return "admin-status-revoked";
  };

  return (
    <div className="admin-dashboard-page">

      <header className="admin-dashboard-hero">
        <div className="admin-dashboard-topbar">
          <Link to="/" className="admin-dashboard-brand">
            StayNest<span>.</span>
          </Link>

          <span className="admin-dashboard-role">
            ADMINISTRATION
          </span>
        </div>

        <div className="admin-dashboard-welcome">
          <p className="admin-dashboard-eyebrow">
            CONTROL CENTRE
          </p>

          <h1>Admin Dashboard</h1>

          <p>
            Manage host authorizations and keep your StayNest
            community secure.
          </p>
        </div>
      </header>

      <main className="admin-dashboard-container">

        {message && (
          <div className="admin-dashboard-message">
            {message}
          </div>
        )}

        <section className="admin-stats-grid">

          <div className="admin-stat-card">
            <span className="admin-stat-icon">✦</span>
            <p>Total Host Records</p>
            <h2>{hosts.length}</h2>
          </div>

          <div className="admin-stat-card">
            <span className="admin-stat-icon">✓</span>
            <p>Authorized Hosts</p>
            <h2>{authorizedCount}</h2>
          </div>

          <div className="admin-stat-card">
            <span className="admin-stat-icon">⌂</span>
            <p>Claimed Accounts</p>
            <h2>{claimedCount}</h2>
          </div>

          <div className="admin-stat-card">
            <span className="admin-stat-icon">−</span>
            <p>Revoked Access</p>
            <h2>{revokedCount}</h2>
          </div>

        </section>

        <section className="admin-panel">

          <div className="admin-section-heading">
            <div>
              <p className="admin-section-eyebrow">
                HOST MANAGEMENT
              </p>
              <h2>Authorize a New Host</h2>
              <p>
                Add an email address to allow someone to register
                as a StayNest host.
              </p>
            </div>
          </div>

          <form onSubmit={addHost} className="admin-host-form">

            <div className="admin-form-field">
              <label htmlFor="hostEmail">Host Email Address</label>

              <input
                id="hostEmail"
                type="email"
                placeholder="Enter host email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="admin-add-button"
            >
              {loading ? "Adding Host..." : "+ Add Host Email"}
            </button>

          </form>

          <p className="admin-form-note">
            Only add email addresses belonging to people you
            want to authorize as hosts.
          </p>

        </section>

        <section className="admin-host-section">

          <div className="admin-host-heading">
            <div>
              <p className="admin-section-eyebrow">
                AUTHORIZATION DIRECTORY
              </p>
              <h2>Host Email Records</h2>
            </div>

            <span className="admin-record-count">
              {hosts.length} RECORDS
            </span>
          </div>

          {pageLoading ? (
            <div className="admin-loading">
              <div className="admin-spinner"></div>
              <p>Loading host records...</p>
            </div>
          ) : hosts.length === 0 ? (
            <div className="admin-empty">
              <span>✦</span>
              <h3>No Host Records Yet</h3>
              <p>
                Authorized host email addresses will appear here
                after you add them.
              </p>
            </div>
          ) : (
            <div className="admin-host-list">

              {hosts.map((host) => (
                <div className="admin-host-card" key={host._id}>

                  <div className="admin-host-avatar">
                    {host.email?.charAt(0).toUpperCase() || "H"}
                  </div>

                  <div className="admin-host-info">
                    <h3>{host.email}</h3>

                    <div className="admin-host-meta">
                      <span className="admin-status-label">
                        STATUS
                      </span>

                      <span
                        className={`admin-status ${getStatusClass(host.status)}`}
                      >
                        {host.status}
                      </span>
                    </div>
                  </div>

                  <div className="admin-host-action">
                    {host.status === "authorized" ? (
                      <button
                        type="button"
                        onClick={() => revokeHost(host._id)}
                        disabled={revokingId === host._id}
                        className="admin-revoke-button"
                      >
                        {revokingId === host._id
                          ? "Revoking..."
                          : "Revoke Access"}
                      </button>
                    ) : (
                      <span className="admin-no-action">
                        No action required
                      </span>
                    )}
                  </div>

                </div>
              ))}

            </div>
          )}

        </section>

        <footer className="admin-dashboard-footer">
          <span>StayNest.</span>
          <p>Thoughtfully managed. Beautifully hosted.</p>
        </footer>

      </main>
    </div>
  );
}

export default AdminDashboard;
