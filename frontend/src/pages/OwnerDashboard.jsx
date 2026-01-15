import { useEffect, useState } from "react";
import api from "../services/api";
import ChangePasswordModal from "../components/ChangePasswordModal";

export default function OwnerDashboard() {
  const [data, setData] = useState(null);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'ascending' });

  useEffect(() => {
    api.get("/owner/ratings").then((res) => setData(res.data)).catch(console.error);
  }, []);

  const logout = () => {
    localStorage.removeItem("token");
    window.location.href = "/";
  };

  const requestSort = (key) => {
    let direction = 'ascending';
    if (sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  const sortData = (ratings) => {
    if (!sortConfig.key) return ratings;
    return [...ratings].sort((a, b) => {
      let valA = a[sortConfig.key] || "";
      let valB = b[sortConfig.key] || "";
      if (typeof valA === 'string') valA = valA.toLowerCase();
      if (typeof valB === 'string') valB = valB.toLowerCase();
      
      if (valA < valB) return sortConfig.direction === 'ascending' ? -1 : 1;
      if (valA > valB) return sortConfig.direction === 'ascending' ? 1 : -1;
      return 0;
    });
  };

  if (!data) return <div className="container"><p>Loading...</p></div>;

  const sortedRatings = sortData(data.ratings);

  return (
    <div className="container">
      <div className="flex justify-between items-center" style={{ marginBottom: "2rem" }}>
        <h1 className="title">Owner Dashboard</h1>
        <div className="flex gap-2">
            <button onClick={() => setIsPasswordModalOpen(true)} className="btn btn-secondary">Change Password</button>
            <button onClick={logout} className="btn btn-secondary">Logout</button>
        </div>
      </div>

      <ChangePasswordModal isOpen={isPasswordModalOpen} onClose={() => setIsPasswordModalOpen(false)} />

      <div className="card" style={{ marginBottom: "2rem", display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <div className="text-secondary">My Store</div>
          <h2 style={{ margin: 0 }}>{data.store}</h2>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div className="text-secondary">Average Rating</div>
          <div style={{ fontSize: "2.5rem", fontWeight: "bold", color: 'var(--accent-primary)' }}>{data.averageRating} <span style={{fontSize: '1.5rem', color: 'gold'}}>★</span></div>
        </div>
      </div>

      <h3 style={{ marginBottom: '1rem' }}>Customer Ratings</h3>
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th onClick={() => requestSort('user')} style={{cursor: 'pointer'}}>Customer Name ↕</th>
              <th onClick={() => requestSort('email')} style={{cursor: 'pointer'}}>Email ↕</th>
              <th onClick={() => requestSort('rating')} style={{cursor: 'pointer'}}>Rating ↕</th>
            </tr>
          </thead>
          <tbody>
            {sortedRatings.length > 0 ? (
              sortedRatings.map((r, i) => (
                <tr key={i}>
                  <td>{r.user}</td>
                  <td>{r.email}</td>
                  <td>
                    <span style={{ color: 'gold' }}>★</span> {r.rating}
                  </td>
                </tr>
              ))
            ) : (
                <tr>
                    <td colSpan={3} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>No ratings yet.</td>
                </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
