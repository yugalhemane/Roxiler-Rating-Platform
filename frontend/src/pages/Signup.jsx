import { useState } from "react";
import api from "../services/api";

export default function Signup() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    address: "",
    password: "",
  });
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const signup = async (e) => {
    e.preventDefault();
    try {
      if (formData.name.length < 20 || formData.name.length > 60) {
        throw new Error("Name must be between 20 and 60 characters");
      }
      if (formData.address.length > 400) {
        throw new Error("Address must be less than 400 characters");
      }
      const passwordRegex = /^(?=.*[A-Z])(?=.*[\W_]).{8,16}$/;
      if (!passwordRegex.test(formData.password)) {
        throw new Error(
          "Password must be 8-16 chars, 1 uppercase, 1 special char"
        );
      }

      await api.post("/auth/register", formData);
      window.location.href = "/";
    } catch (err) {
      setError(
        err.response?.data?.message || err.response?.data?.errors?.[0]?.message || err.message
      );
    }
  };

  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh", width: "100%", padding: "2rem 0" }}>
      <form onSubmit={signup} className="card" style={{ width: "100%", maxWidth: "500px" }}>
        <h2 className="title" style={{ textAlign: "center" }}>Create Account</h2>
        <p className="subtitle" style={{ textAlign: "center" }}>Join the community</p>

        {error && <div style={{ color: "var(--danger)", marginBottom: "1rem", textAlign: "center", background: "rgba(239, 68, 68, 0.1)", padding: "0.5rem", borderRadius: "var(--radius-sm)" }}>{error}</div>}

        <div className="form-group">
          <label>Full Name (Min 20 chars)</label>
          <input
            name="name"
            placeholder="Johnathan Doe..."
            value={formData.name}
            onChange={handleChange}
            required
            minLength={20}
            maxLength={60}
          />
        </div>

        <div className="form-group">
          <label>Email Address</label>
          <input
            name="email"
            type="email"
            placeholder="john@example.com"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Address</label>
          <textarea
            name="address"
            placeholder="123 Main St, City, Country"
            value={formData.address}
            onChange={handleChange}
            rows={3}
          />
        </div>

        <div className="form-group">
          <label>Password</label>
          <input
            name="password"
            type="password"
            placeholder="8-16 chars, 1 Upper, 1 Special"
            value={formData.password}
            onChange={handleChange}
            required
          />
        </div>

        <button type="submit" className="btn btn-primary" style={{ width: "100%" }}>
          Sign Up
        </button>

        <p style={{ marginTop: "1.5rem", textAlign: "center", color: "var(--text-secondary)" }}>
          Already have an account? <a href="/" style={{ color: "var(--accent-primary)" }}>Login</a>
        </p>
      </form>
    </div>
  );
}
