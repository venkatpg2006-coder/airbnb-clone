
import { useState } from "react";
import api from "../api";

function HostRegister() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    otp: ""
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const sendOTP = async () => {
    if (!form.email.trim()) {
      setMessage("Please enter your authorized email address.");
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      const response = await api.post(
        "/host-registration/send-otp",
        { email: form.email }
      );

      setMessage(response.data.message);
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to send OTP."
      );
    } finally {
      setLoading(false);
    }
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
        password: "",
        otp: ""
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
    <div style={{
      maxWidth: "420px",
      margin: "50px auto",
      padding: "25px",
      border: "1px solid #ddd",
      borderRadius: "12px"
    }}>
      <h2>Become a Host</h2>
      <p>Register using an email authorized by the admin.</p>

      <form onSubmit={registerHost}>
        <input
          name="name"
          placeholder="Full Name"
          value={form.name}
          onChange={handleChange}
          required
          style={inputStyle}
        />

        <input
          name="email"
          type="email"
          placeholder="Authorized Email"
          value={form.email}
          onChange={handleChange}
          required
          style={inputStyle}
        />

        <button
          type="button"
          onClick={sendOTP}
          disabled={loading}
          style={buttonStyle}
        >
          Send OTP
        </button>

        <input
          name="otp"
          placeholder="Enter 6-digit OTP"
          value={form.otp}
          onChange={handleChange}
          maxLength="6"
          required
          style={inputStyle}
        />

        <input
          name="password"
          type="password"
          placeholder="Create Password (minimum 8 characters)"
          value={form.password}
          onChange={handleChange}
          minLength="8"
          required
          style={inputStyle}
        />

        <button
          type="submit"
          disabled={loading}
          style={buttonStyle}
        >
          Register as Host
        </button>
      </form>

      {message && (
        <p style={{ marginTop: "15px" }}>{message}</p>
      )}
    </div>
  );
}

const inputStyle = {
  display: "block",
  width: "100%",
  padding: "12px",
  margin: "12px 0",
  boxSizing: "border-box"
};

const buttonStyle = {
  width: "100%",
  padding: "12px",
  margin: "8px 0",
  backgroundColor: "#ff385c",
  color: "white",
  border: "none",
  borderRadius: "6px",
  cursor: "pointer"
};

export default HostRegister;
