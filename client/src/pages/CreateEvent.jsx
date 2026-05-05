import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { eventService } from '../services/api';

const CATEGORIES = ['conference','workshop','seminar','networking','concert','sports','other'];

export default function CreateEvent() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ title:'',description:'',date:'',time:'',location:'',capacity:'',category:'other',tags:'' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const payload = { ...form, capacity: parseInt(form.capacity), tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [] };
      const res = await eventService.create(payload);
      navigate(`/events/${res.data.event._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create event.');
    } finally { setLoading(false); }
  };

  return (
    <div>
      <div className="page-hero">
        <div className="container">
          <h1>Create Event 🎉</h1>
          <p>Fill in the details to publish your event</p>
        </div>
      </div>
      <div className="container page">
        <div className="card fade-up" style={{ maxWidth: 720, margin: '0 auto', padding: '2.5rem' }}>
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Event Title *</label>
              <input id="event-title" name="title" className="form-control" placeholder="e.g. React Summit 2024" value={form.title} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label className="form-label">Description *</label>
              <textarea id="event-desc" name="description" className="form-control" placeholder="Describe your event…" value={form.description} onChange={handleChange} required rows={5} />
            </div>
            <div className="grid-2 gap-2">
              <div className="form-group">
                <label className="form-label">Date *</label>
                <input id="event-date" name="date" type="date" className="form-control" value={form.date} onChange={handleChange} required min={new Date().toISOString().split('T')[0]} />
              </div>
              <div className="form-group">
                <label className="form-label">Time *</label>
                <input id="event-time" name="time" type="time" className="form-control" value={form.time} onChange={handleChange} required />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Location *</label>
              <input id="event-location" name="location" className="form-control" placeholder="e.g. Mumbai Convention Centre" value={form.location} onChange={handleChange} required />
            </div>
            <div className="grid-2 gap-2">
              <div className="form-group">
                <label className="form-label">Capacity *</label>
                <input id="event-capacity" name="capacity" type="number" min="1" className="form-control" placeholder="Max attendees" value={form.capacity} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Category *</label>
                <select id="event-category" name="category" className="form-control" value={form.category} onChange={handleChange}>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Tags (comma-separated, optional)</label>
              <input id="event-tags" name="tags" className="form-control" placeholder="e.g. tech, react, frontend" value={form.tags} onChange={handleChange} />
            </div>
            <div className="flex gap-2 mt-3">
              <button type="button" onClick={() => navigate(-1)} className="btn btn-secondary">Cancel</button>
              <button id="create-event-btn" type="submit" className="btn btn-primary flex-1" disabled={loading}>
                {loading ? 'Creating…' : '🚀 Publish Event'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
