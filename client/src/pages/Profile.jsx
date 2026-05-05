import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { userService } from '../services/api';

export default function Profile() {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({ name:'', phone:'', bio:'' });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ type:'', text:'' });
  const [pwForm, setPwForm] = useState({ currentPassword:'', newPassword:'', confirm:'' });

  useEffect(() => {
    if (user) setForm({ name: user.name || '', phone: user.phone || '', bio: user.bio || '' });
  }, [user]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setMsg({ type:'', text:'' });
    try {
      await userService.updateProfile(form);
      await refreshUser();
      setMsg({ type:'success', text:'Profile updated successfully!' });
    } catch (err) {
      setMsg({ type:'error', text: err.response?.data?.message || 'Update failed.' });
    } finally { setLoading(false); }
  };

  const roleColor = { user:'badge-primary', organizer:'badge-success', admin:'badge-warning' };

  return (
    <div>
      <div className="page-hero">
        <div className="container">
          <h1>My Profile 👤</h1>
          <p>Manage your account information</p>
        </div>
      </div>
      <div className="container page">
        <div style={{ maxWidth: 640, margin: '0 auto' }}>

          {/* Avatar + info card */}
          <div className="card mb-3 fade-up" style={{ padding: '2rem', display:'flex', alignItems:'center', gap:'1.5rem' }}>
            <div className="avatar avatar-lg">{user?.name?.charAt(0).toUpperCase()}</div>
            <div>
              <h2 style={{ marginBottom: '0.25rem' }}>{user?.name}</h2>
              <div style={{ color:'var(--text-muted)', fontSize:'0.9rem', marginBottom:'0.5rem' }}>{user?.email}</div>
              <span className={`badge ${roleColor[user?.role] || 'badge-primary'}`}>{user?.role}</span>
            </div>
          </div>

          {/* Edit form */}
          <div className="card fade-up" style={{ padding: '2rem' }}>
            <h3 style={{ marginBottom:'1.5rem' }}>Update Information</h3>
            {msg.text && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input id="profile-name" name="name" className="form-control" value={form.name} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input className="form-control" value={user?.email || ''} disabled style={{ opacity:0.6 }} />
                <div className="form-error">Email cannot be changed</div>
              </div>
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input id="profile-phone" name="phone" className="form-control" placeholder="+91 98765 43210" value={form.phone} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Bio</label>
                <textarea id="profile-bio" name="bio" className="form-control" placeholder="Tell us about yourself…" value={form.bio} onChange={handleChange} rows={4} />
              </div>
              <button id="save-profile-btn" type="submit" className="btn btn-primary w-full" disabled={loading}>
                {loading ? 'Saving…' : '💾 Save Changes'}
              </button>
            </form>
          </div>

          {/* Account stats */}
          <div className="card mt-3 fade-up" style={{ padding: '1.5rem' }}>
            <h3 style={{ marginBottom:'1rem' }}>Account Info</h3>
            <div style={{ display:'flex', flexDirection:'column', gap:'0.75rem' }}>
              {[
                ['Account Role', user?.role],
                ['Member Since', user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN',{ day:'numeric',month:'long',year:'numeric' }) : 'N/A'],
                ['User ID', user?.id || user?._id],
              ].map(([label, value]) => (
                <div key={label} className="flex-between" style={{ borderBottom:'1px solid var(--border)', paddingBottom:'0.5rem' }}>
                  <span style={{ fontSize:'0.85rem', color:'var(--text-muted)' }}>{label}</span>
                  <span style={{ fontSize:'0.85rem', color:'var(--text-light)', fontFamily:'monospace' }}>{value}</span>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
