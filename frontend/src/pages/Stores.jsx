import { useEffect, useState } from "react";
import api from "../services/api";
import ChangePasswordModal from "../components/ChangePasswordModal";

export default function Stores() {
  const [stores, setStores] = useState([]);
  const [search, setSearch] = useState("");
  const [addressSearch, setAddressSearch] = useState("");
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);

  const load = async () => {
    try {
      const res = await api.get("/store");
      setStores(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const rate = async (storeId, rating) => {
    try {
      await api.post("/rating", { storeId, rating });
      load();
    } catch (err) {
      alert(err.response?.data?.message || "Error submitting rating");
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    window.location.href = "/";
  };

  useEffect(() => {
    load();
  }, []);

  const filteredStores = stores.filter(s => 
    s.name.toLowerCase().includes(search.toLowerCase()) &&
    s.address.toLowerCase().includes(addressSearch.toLowerCase())
  );

  return (
    <div className="container">
      <div className="flex justify-between items-center" style={{ marginBottom: "2rem" }}>
        <h1 className="title">Stores</h1>
        <div className="flex gap-2">
            <button onClick={() => setIsPasswordModalOpen(true)} className="btn btn-secondary">Change Password</button>
            <button onClick={logout} className="btn btn-secondary">Logout</button>
        </div>
      </div>

      <ChangePasswordModal isOpen={isPasswordModalOpen} onClose={() => setIsPasswordModalOpen(false)} />

      <div className="card" style={{ marginBottom: "2rem" }}>
        <div className="grid grid-cols-3" style={{ gap: "1rem" }}>
          <div>
            <label>Search by Name</label>
            <input 
              placeholder="Store Name..." 
              value={search} 
              onChange={e => setSearch(e.target.value)} 
            />
          </div>
          <div>
            <label>Search by Address</label>
            <input 
              placeholder="Address..." 
              value={addressSearch} 
              onChange={e => setAddressSearch(e.target.value)} 
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3" style={{ marginTop: "1rem" }}>
        {filteredStores.map((s) => (
          <div key={s.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <div className="flex justify-between items-start">
              <h3 style={{ margin: 0, fontSize: '1.25rem' }}>{s.name}</h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', background: 'rgba(255,255,255,0.05)', padding: '0.25rem 0.5rem', borderRadius: '4px' }}>
                <span style={{ color: 'gold' }}>★</span>
                <span style={{ fontWeight: 'bold' }}>{s.averageRating}</span>
              </div>
            </div>
            
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{s.address}</p>
            
            <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
              <div style={{ marginBottom: '0.5rem', fontSize: '0.9rem' }}>
                Your Rating: <span style={{ fontWeight: 600, color: s.userRating ? 'var(--accent-primary)' : 'inherit' }}>{s.userRating || "Not Rated"}</span>
              </div>
              
              <div style={{ display: 'flex', gap: '0.25rem' }}>
                {[1,2,3,4,5].map((r) => (
                  <button 
                    key={r} 
                    onClick={() => rate(s.id, r)}
                    style={{ 
                      flex: 1, 
                      padding: '0.5rem 0',
                      cursor: 'pointer',
                      background: s.userRating === r ? 'var(--accent-primary)' : 'var(--bg-primary)',
                      border: `1px solid ${s.userRating === r ? 'var(--accent-primary)' : 'var(--border-color)'}`,
                      color: s.userRating === r ? 'white' : 'var(--text-secondary)',
                      borderRadius: '4px'
                    }}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
