
import { useEffect, useState } from "react";
import api from "../api";

function AdminDashboard() {
  const [email, setEmail] = useState("");
  const [hosts, setHosts] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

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
    }
  };

  useEffect(() => {
    if (token) {
      loadHosts();
    } else {
      setMessage("Please log in as Admin first.");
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

      setMessage(response.data.message || "Host email added successfully.");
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

      const response = await api.delete(
        `/admin/host-emails/${id}`,
        authConfig
      );

      setMessage(response.data.message || "Authorization revoked.");
      await loadHosts();
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Unable to revoke authorization."
      );
    }
  };

  return (
    <div style={styles.container}>
      <h1>Admin Dashboard</h1>
      <p>Manage authorized host registrations.</p>

      <section style={styles.section}>
        <h2>Add Authorized Host</h2>

        <form onSubmit={addHost} style={styles.form}>
          <input
            type="email"
            placeholder="Enter host email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={styles.input}
          />

          <button
            type="submit"
            disabled={loading}
            style={styles.button}
          >
            {loading ? "Adding..." : "Add Host Email"}
          </button>
        </form>
      </section>

      {message && <p>{message}</p>}

      <section style={styles.section}>
        <h2>Host Email List</h2>

        {hosts.length === 0 ? (
          <p>No host email records found.</p>
        ) : (
          hosts.map((host) => (
            <div key={host._id} style={styles.hostCard}>
              <div>
                <strong>{host.email}</strong>
                <p>Status: {host.status}</p>
              </div>

              {host.status === "authorized" && (
                <button
                  onClick={() => revokeHost(host._id)}
                  style={styles.revokeButton}
                >
                  Revoke
                </button>
              )}
            </div>
          ))
        )}
      </section>
    </div>
  );
}

const styles = {
  container: {
    maxWidth: "800px",
    margin: "40px auto",
    padding: "20px"
  },
  section: {
    marginTop: "30px",
    padding: "20px",
    border: "1px solid #ddd",
    borderRadius: "10px"
  },
  form: {
    display: "flex",
    gap: "10px",
    flexWrap: "wrap"
  },
  input: {
    flex: "1",
    minWidth: "200px",
    padding: "12px"
  },
  button: {
    padding: "12px 20px",
    background: "#ff385c",
    color: "white",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer"
  },
  hostCard: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "15px",
    padding: "15px",
    marginTop: "12px",
    border: "1px solid #ddd",
    borderRadius: "8px"
  },
  revokeButton: {
    padding: "9px 15px",
    background: "#d32f2f",
    color: "white",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer"
  }
};

export default AdminDashboard;
