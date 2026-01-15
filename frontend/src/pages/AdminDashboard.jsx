import { useEffect, useState } from "react";
import api from "../services/api";
import ChangePasswordModal from "../components/ChangePasswordModal";

export default function AdminDashboard() {
  const [stats, setStats] = useState({ totalUsers: 0, totalStores: 0, totalRatings: 0 });
  const [users, setUsers] = useState([]);
  const [stores, setStores] = useState([]);
  const [activeTab, setActiveTab] = useState("users"); // users | stores
  
  // Modals
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [isStoreModalOpen, setIsStoreModalOpen] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);

  // Forms
  const [newUser, setNewUser] = useState({ name: "", email: "", password: "", address: "", role: "USER" });
  const [newStore, setNewStore] = useState({ name: "", email: "", address: "", ownerId: "" });

  // Filters
  const [userFilters, setUserFilters] = useState({ name: "", email: "", address: "", role: "" });
  const [storeFilters, setStoreFilters] = useState({ name: "", email: "", address: "" });

  // Sorting
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'ascending' });

  const loadStats = async () => {
    try {
      const res = await api.get("/admin/dashboard");
      setStats(res.data);
    } catch (err) { console.error(err); }
  };

  const loadUsers = async () => {
    try {
      // Build query string
      const params = new URLSearchParams(userFilters).toString();
      const res = await api.get(`/admin/users?${params}`);
      setUsers(res.data);
    } catch (err) { console.error(err); }
  };

  const loadStores = async () => {
    try {
      const params = new URLSearchParams(storeFilters).toString();
      const res = await api.get(`/admin/stores?${params}`);
      setStores(res.data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    loadStats();
    loadUsers();
    loadStores();
  }, []); // Initial load

  const handleUserFilterChange = (e) => {
    setUserFilters({ ...userFilters, [e.target.name]: e.target.value });
  };
  
  const handleStoreFilterChange = (e) => {
    setStoreFilters({ ...storeFilters, [e.target.name]: e.target.value });
  };

  // Trigger search on button click (or could be debounced)
  const handleUserSearch = () => loadUsers();
  const handleStoreSearch = () => loadStores();

  const addUser = async (e) => {
    e.preventDefault();
    try {
      await api.post("/admin/add-user", newUser);
      setIsUserModalOpen(false);
      setNewUser({ name: "", email: "", password: "", address: "", role: "USER" });
      loadUsers();
      loadStats();
    } catch (err) {
      alert(err.response?.data?.message || JSON.stringify(err.response?.data?.errors));
    }
  };

  const addStore = async (e) => {
    e.preventDefault();
    try {
      await api.post("/admin/add-store", { ...newStore, ownerId: Number(newStore.ownerId) });
      setIsStoreModalOpen(false);
      setNewStore({ name: "", email: "", address: "", ownerId: "" });
      loadStores();
      loadStats();
    } catch (err) {
      alert(err.response?.data?.message || JSON.stringify(err.response?.data?.errors));
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    window.location.href = "/";
  };

  // Sorting Logic
  const requestSort = (key) => {
    let direction = 'ascending';
    if (sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  const sortData = (data) => {
    if (!sortConfig.key) return data;
    
    return [...data].sort((a, b) => {
      let valA = a[sortConfig.key] || "";
      let valB = b[sortConfig.key] || "";
      
      // Numeric check
      if (!isNaN(valA) && !isNaN(valB)) {
        valA = Number(valA);
        valB = Number(valB);
      } else {
        valA = valA.toString().toLowerCase();
        valB = valB.toString().toLowerCase();
      }

      if (valA < valB) return sortConfig.direction === 'ascending' ? -1 : 1;
      if (valA > valB) return sortConfig.direction === 'ascending' ? 1 : -1;
      return 0;
    });
  };

  const sortedUsers = sortData(users);
  const sortedStores = sortData(stores);

  return (
    <div className="container">
      <div className="flex justify-between items-center" style={{ marginBottom: "2rem" }}>
        <h1 className="title">Admin Dashboard</h1>
        <div className="flex gap-2">
            <button onClick={() => setIsPasswordModalOpen(true)} className="btn btn-secondary">Change Password</button>
            <button onClick={logout} className="btn btn-secondary">Logout</button>
        </div>
      </div>
      
      <ChangePasswordModal isOpen={isPasswordModalOpen} onClose={() => setIsPasswordModalOpen(false)} />

      {/* Stats Cards */}
      <div className="grid grid-cols-3" style={{ marginBottom: "2rem" }}>
        <div className="card">
          <h3 className="subtitle" style={{ margin: 0 }}>Total Users</h3>
          <p className="title" style={{ margin: 0 }}>{stats.totalUsers}</p>
        </div>
        <div className="card">
          <h3 className="subtitle" style={{ margin: 0 }}>Total Stores</h3>
          <p className="title" style={{ margin: 0 }}>{stats.totalStores}</p>
        </div>
        <div className="card">
          <h3 className="subtitle" style={{ margin: 0 }}>Total Ratings</h3>
          <p className="title" style={{ margin: 0 }}>{stats.totalRatings}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-4" style={{ marginBottom: "1.5rem", borderBottom: "1px solid var(--border-color)" }}>
        <button 
          className={`btn ${activeTab === "users" ? "btn-primary" : "btn-secondary"}`}
          onClick={() => setActiveTab("users")}
          style={{ borderBottomLeftRadius: 0, borderBottomRightRadius: 0, borderBottom: "none" }}
        >
          Manage Users
        </button>
        <button 
          className={`btn ${activeTab === "stores" ? "btn-primary" : "btn-secondary"}`}
          onClick={() => setActiveTab("stores")}
          style={{ borderBottomLeftRadius: 0, borderBottomRightRadius: 0, borderBottom: "none" }}
        >
          Manage Stores
        </button>
      </div>

      {/* Users Tab */}
      {activeTab === "users" && (
        <div className="card">
          <div className="flex justify-between items-center" style={{ marginBottom: "1rem" }}>
            <h2>Users List</h2>
            <button className="btn btn-primary" onClick={() => setIsUserModalOpen(true)}>+ Add User</button>
          </div>

          {/* User Filters */}
          <div className="grid grid-cols-3" style={{ gap: "1rem", marginBottom: "1rem" }}>
            <input name="name" placeholder="Filter by Name" value={userFilters.name} onChange={handleUserFilterChange} />
            <input name="email" placeholder="Filter by Email" value={userFilters.email} onChange={handleUserFilterChange} />
            <input name="address" placeholder="Filter by Address" value={userFilters.address} onChange={handleUserFilterChange} />
            <select name="role" value={userFilters.role} onChange={handleUserFilterChange}>
              <option value="">All Roles</option>
              <option value="ADMIN">Admin</option>
              <option value="USER">User</option>
              <option value="STORE_OWNER">Store Owner</option>
            </select>
            <button className="btn btn-secondary" onClick={handleUserSearch}>Apply Filters</button>
          </div>

          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th onClick={() => requestSort('name')} style={{cursor: 'pointer'}}>Name ↕</th>
                  <th onClick={() => requestSort('email')} style={{cursor: 'pointer'}}>Email ↕</th>
                  <th onClick={() => requestSort('role')} style={{cursor: 'pointer'}}>Role ↕</th>
                  <th onClick={() => requestSort('address')} style={{cursor: 'pointer'}}>Address ↕</th>
                  <th onClick={() => requestSort('rating')} style={{cursor: 'pointer'}}>Owner Rating ↕</th>
                </tr>
              </thead>
              <tbody>
                {sortedUsers.map(u => (
                  <tr key={u.id}>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td>
                      <span style={{ 
                        padding: "0.25rem 0.5rem", 
                        borderRadius: "4px", 
                        background: u.role === "ADMIN" ? "rgba(99, 102, 241, 0.2)" : u.role === "STORE_OWNER" ? "rgba(16, 185, 129, 0.2)" : "rgba(148, 163, 184, 0.1)",
                        color: u.role === "ADMIN" ? "#818cf8" : u.role === "STORE_OWNER" ? "#34d399" : "#cbd5e1",
                        fontSize: "0.8rem"
                      }}>
                        {u.role}
                      </span>
                    </td>
                    <td>{u.address}</td>
                    <td>{u.rating ? `★ ${u.rating}` : "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Stores Tab */}
      {activeTab === "stores" && (
        <div className="card">
          <div className="flex justify-between items-center" style={{ marginBottom: "1rem" }}>
            <h2>Stores List</h2>
            <button className="btn btn-primary" onClick={() => setIsStoreModalOpen(true)}>+ Add Store</button>
          </div>

           {/* Store Filters */}
           <div className="grid grid-cols-3" style={{ gap: "1rem", marginBottom: "1rem" }}>
            <input name="name" placeholder="Filter by Name" value={storeFilters.name} onChange={handleStoreFilterChange} />
            <input name="email" placeholder="Filter by Email" value={storeFilters.email} onChange={handleStoreFilterChange} />
            <input name="address" placeholder="Filter by Address" value={storeFilters.address} onChange={handleStoreFilterChange} />
            <button className="btn btn-secondary" onClick={handleStoreSearch}>Apply Filters</button>
          </div>

          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th onClick={() => requestSort('name')} style={{cursor: 'pointer'}}>Store Name ↕</th>
                  <th onClick={() => requestSort('email')} style={{cursor: 'pointer'}}>Email ↕</th>
                  <th onClick={() => requestSort('address')} style={{cursor: 'pointer'}}>Address ↕</th>
                  <th onClick={() => requestSort('rating')} style={{cursor: 'pointer'}}>Rating ↕</th>
                </tr>
              </thead>
              <tbody>
                {sortedStores.map(s => (
                  <tr key={s.id}>
                    <td>{s.name}</td>
                    <td>{s.email}</td>
                    <td>{s.address}</td>
                    <td style={{ color: "gold" }}>★ {s.rating}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add User Modal */}
      {isUserModalOpen && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.7)", display: "flex", justifyContent: "center", alignItems: "center" }}>
          <div className="card" style={{ width: "500px" }}>
            <h2>Add New User</h2>
            <form onSubmit={addUser}>
              <div className="form-group"><label>Name (Min 20 chars)</label><input value={newUser.name} onChange={e => setNewUser({...newUser, name: e.target.value})} required minLength={20} /></div>
              <div className="form-group"><label>Email</label><input type="email" value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})} required /></div>
              <div className="form-group"><label>Password (8-16 chars, 1 Upper, 1 Special)</label><input value={newUser.password} onChange={e => setNewUser({...newUser, password: e.target.value})} required /></div>
              <div className="form-group"><label>Address</label><input value={newUser.address} onChange={e => setNewUser({...newUser, address: e.target.value})} required /></div>
              <div className="form-group"><label>Role</label>
                <select value={newUser.role} onChange={e => setNewUser({...newUser, role: e.target.value})}>
                  <option value="USER">Normal User</option>
                  <option value="STORE_OWNER">Store Owner</option>
                  <option value="ADMIN">System Admin</option>
                </select>
              </div>
              <div className="flex gap-2">
                <button type="submit" className="btn btn-primary">Create User</button>
                <button type="button" onClick={() => setIsUserModalOpen(false)} className="btn btn-danger">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Store Modal */}
      {isStoreModalOpen && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.7)", display: "flex", justifyContent: "center", alignItems: "center" }}>
          <div className="card" style={{ width: "500px" }}>
            <h2>Add New Store</h2>
            <form onSubmit={addStore}>
              <div className="form-group"><label>Store Name</label><input value={newStore.name} onChange={e => setNewStore({...newStore, name: e.target.value})} required /></div>
              <div className="form-group"><label>Store Email</label><input type="email" value={newStore.email} onChange={e => setNewStore({...newStore, email: e.target.value})} required /></div>
              <div className="form-group"><label>Address</label><input value={newStore.address} onChange={e => setNewStore({...newStore, address: e.target.value})} required /></div>
              <div className="form-group"><label>Owner ID (See Users List)</label><input type="number" value={newStore.ownerId} onChange={e => setNewStore({...newStore, ownerId: e.target.value})} required /></div>
              <div className="flex gap-2">
                <button type="submit" className="btn btn-primary">Create Store</button>
                <button type="button" onClick={() => setIsStoreModalOpen(false)} className="btn btn-danger">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
