import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { eventService } from '../services/api';

const CATEGORIES = ['conference','workshop','seminar','networking','concert','sports','other'];
const STATUSES   = ['upcoming','ongoing','completed','cancelled'];

export default function EditEvent() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({ title:'',description:'',date:'',time:'',location:'',capacity:'',category:'other',status:'upcoming',tags:'' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => { fetchEvent(); }, [id]);

  const fetchEvent = async () => {
    try {
      const res = await eventService.getById(id);
      const ev = res.data.event;
      setForm({
        title: ev.title, description: ev.description,
        date: new Date(ev.date).toISOString().split('T')[0],
        time: ev.time, location: ev.location,
        capacity: ev.capacity, category: ev.category,
        status: ev.status, tags: (ev.tags || []).join(', '),
      });
    } catch { navigate('/'); }
    finally { setFetching(false); }
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const payload = { ...form, capacity: parseInt(form.capacity), tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [] };
      await eventService.update(id, payload);
      navigate(`/events/${id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update event.');
    } finally { setLoading(false); }
  };

  if (fetching) return <div className="loader-wrap"><div className="spinner"></div></div>;

  return (
    <div>
      <div className="page-hero">
        <div className="container">
          <h1>Edit Event ✏️</h1>
          <p>Update the event details below</p>
        </div>
      </div>
      <div className="container page">
        <div className="card fade-up" style={{ maxWidth: 720, margin: '0 auto', padding: '2.5rem' }}>
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Event Title *</label>
              <input id="edit-title" name="title" className="form-control" value={form.title} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label className="form-label">Description *</label>
              <textarea id="edit-desc" name="description" className="form-control" value={form.description} onChange={handleChange} required rows={5} />
            </div>
            <div className="grid-2 gap-2">
              <div className="form-group">
                <label className="form-label">Date *</label>
                <input id="edit-date" name="date" type="date" className="form-control" value={form.date} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Time *</label>
                <input id="edit-time" name="time" type="time" className="form-control" value={form.time} onChange={handleChange} required />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Location *</label>
              <input id="edit-location" name="location" className="form-control" value={form.location} onChange={handleChange} required />
            </div>
            <div className="grid-2 gap-2">
              <div className="form-group">
                <label className="form-label">Capacity *</label>
                <input id="edit-capacity" name="capacity" type="number" min="1" className="form-control" value={form.capacity} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select id="edit-category" name="category" className="form-control" value={form.category} onChange={handleChange}>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select id="edit-status" name="status" className="form-control" value={form.status} onChange={handleChange}>
                {STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Tags (comma-separated)</label>
              <input id="edit-tags" name="tags" className="form-control" value={form.tags} onChange={handleChange} />
            </div>
            <div className="flex gap-2 mt-3">
              <button type="button" onClick={() => navigate(`/events/${id}`)} className="btn btn-secondary">Cancel</button>
              <button id="save-event-btn" type="submit" className="btn btn-primary flex-1" disabled={loading}>
                {loading ? 'Saving…' : '💾 Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
