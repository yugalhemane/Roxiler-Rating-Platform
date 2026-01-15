import { useState } from "react";
import api from "../services/api";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const login = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post("/auth/login", { email, password });
      console.log("Login Response Data:", res.data);
      if (!res.data.token) {
        throw new Error("Token missing in response");
      }
      localStorage.setItem("token", res.data.token);

      // 2. Decode the token to get the user's role
      const payload = JSON.parse(atob(res.data.token.split(".")[1]));
      
      console.log("Login Success. Role:", payload.role);

      // 3. Role-Based Login Logic: Redirect based on role
      const rolePaths = {
        ADMIN: "/admin",      // Systems Administrators -> Admin Dashboard
        STORE_OWNER: "/owner",// Store Owners -> Owner Dashboard
        USER: "/stores",      // Normal Users -> Stores List
      };
      
      
      
      window.location.href = rolePaths[payload.role] || "/stores";
    } catch (err) {
      console.error("Login Error:", err);
      console.log("Error Response Body:", err.response?.data);
      setError(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh", width: "100%" }}>
      <form onSubmit={login} className="card" style={{ width: "100%", maxWidth: "400px" }}>
        <h2 className="title" style={{ textAlign: "center" }}>Welcome Back</h2>
        <p className="subtitle" style={{ textAlign: "center" }}>Sign in to continue</p>

        {error && <div style={{ color: "var(--danger)", marginBottom: "1rem", textAlign: "center" }}>{error}</div>}

        <div className="form-group">
          <label>Email Address</label>
          <input 
            type="email" 
            placeholder="john@example.com" 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label>Password</label>
          <input
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <button type="submit" className="btn btn-primary" style={{ width: "100%" }}>
          Login
        </button>

        <p style={{ marginTop: "1.5rem", textAlign: "center", color: "var(--text-secondary)" }}>
          Don't have an account? <a href="/signup" style={{ color: "var(--accent-primary)" }}>Sign up</a>
        </p>
      </form>
    </div>
  );
}

