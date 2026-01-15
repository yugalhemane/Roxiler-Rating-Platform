import { useState } from "react";
import api from "../services/api";

export default function ChangePasswordModal({ isOpen, onClose }) {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      await api.post("/auth/change-password", { oldPassword, newPassword });
      setSuccess("Password updated successfully");
      setOldPassword("");
      setNewPassword("");
      setTimeout(onClose, 2000);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.errors?.[0]?.message ||
        "Failed to update password"
      );
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: "rgba(0,0,0,0.7)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 1000,
      }}
    >
      <div className="card" style={{ width: "400px", maxWidth: "90%" }}>
        <h2 className="title" style={{ fontSize: "1.5rem" }}>Change Password</h2>
        
        {error && <div style={{ color: "var(--danger)", marginBottom: "1rem" }}>{error}</div>}
        {success && <div style={{ color: "var(--success)", marginBottom: "1rem" }}>{success}</div>}
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Old Password</label>
            <input
              type="password"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label>New Password</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
          </div>
          
          <div className="flex gap-2" style={{ marginTop: "1.5rem" }}>
            <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Update</button>
            <button type="button" onClick={onClose} className="btn btn-secondary">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}
