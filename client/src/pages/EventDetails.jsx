import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { eventService, registrationService } from '../services/api';
import { useAuth } from '../context/AuthContext';

const CATEGORY_EMOJI = { conference:'🎤',workshop:'🔧',seminar:'📚',networking:'🤝',concert:'🎵',sports:'⚽',other:'🎯' };
const STATUS_BADGE = { upcoming:'badge-success',ongoing:'badge-info',completed:'badge-grey',cancelled:'badge-danger' };

export default function EventDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, isOrganizer } = useAuth();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isRegistered, setIsRegistered] = useState(false);
  const [regLoading, setRegLoading] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  useEffect(() => { fetchEvent(); }, [id]);
  useEffect(() => { if (isAuthenticated && event) checkReg(); }, [isAuthenticated, event]);

  const fetchEvent = async () => {
    setLoading(true);
    try {
      const res = await eventService.getById(id);
      setEvent(res.data.event);
    } catch { navigate('/'); }
    finally { setLoading(false); }
  };

  const checkReg = async () => {
    try {
      const res = await registrationService.checkRegistration(id);
      setIsRegistered(res.data.isRegistered);
    } catch {}
  };

  const handleRegister = async () => {
    if (!isAuthenticated) { navigate('/login'); return; }
    setRegLoading(true); setMsg({ type: '', text: '' });
    try {
      if (isRegistered) {
        await registrationService.unregister(id);
        setIsRegistered(false);
        setEvent(ev => ({ ...ev, registeredCount: ev.registeredCount - 1 }));
        setMsg({ type: 'success', text: 'Successfully unregistered from the event.' });
      } else {
        await registrationService.register(id);
        setIsRegistered(true);
        setEvent(ev => ({ ...ev, registeredCount: ev.registeredCount + 1 }));
        setMsg({ type: 'success', text: '🎉 Registration confirmed! Check your notifications.' });
      }
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Action failed.' });
    } finally { setRegLoading(false); }
  };

  const handleDelete = async () => {
    try {
      await eventService.delete(id);
      navigate('/');
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Delete failed.' });
      setShowDeleteModal(false);
    }
  };

  const canManage = isOrganizer && (user?.id === event?.organizerId || user?.role === 'admin');
  const isFull = event && event.registeredCount >= event.capacity;
  const pct = event ? Math.min(100, Math.round((event.registeredCount / event.capacity) * 100)) : 0;

  if (loading) return <div className="loader-wrap"><div className="spinner"></div></div>;
  if (!event) return null;

  return (
    <div className="page container fade-up">
      <div style={{ marginBottom: '1.5rem' }}>
        <Link to="/" style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>← Back to Events</Link>
      </div>

      <div className="grid-2 gap-3" style={{ alignItems: 'start' }}>
        {/* LEFT COLUMN */}
        <div style={{ gridColumn: '1 / 2' }}>
          <div className="card" style={{ marginBottom: '1.5rem', padding: '2rem' }}>
            <div style={{ fontSize: '5rem', textAlign: 'center', marginBottom: '1rem', background: 'linear-gradient(135deg, #1a1a3e, #2d2b7a)', borderRadius: 'var(--radius)', padding: '2rem' }}>
              {CATEGORY_EMOJI[event.category] || '🎯'}
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
              <span className={`badge badge-primary`}>{event.category}</span>
              <span className={`badge ${STATUS_BADGE[event.status]}`}>{event.status}</span>
            </div>
            <h1 style={{ marginBottom: '1rem', fontSize: '1.6rem' }}>{event.title}</h1>
            <p style={{ lineHeight: 1.7, color: 'var(--text)' }}>{event.description}</p>
          </div>

          {canManage && (
            <div className="card" style={{ padding: '1.25rem' }}>
              <h3 style={{ marginBottom: '1rem' }}>Manage Event</h3>
              <div className="flex gap-2">
                <Link to={`/events/${id}/edit`} className="btn btn-secondary flex-1">✏️ Edit</Link>
                <button onClick={() => setShowDeleteModal(true)} className="btn btn-danger flex-1">🗑️ Delete</button>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN */}
        <div>
          <div className="card" style={{ padding: '1.75rem', marginBottom: '1.5rem' }}>
            <h3 style={{ marginBottom: '1.25rem' }}>Event Details</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {[
                ['📅', 'Date', new Date(event.date).toLocaleDateString('en-IN', { weekday:'long',day:'numeric',month:'long',year:'numeric' })],
                ['⏰', 'Time', event.time],
                ['📍', 'Location', event.location],
                ['👤', 'Organizer', event.organizerName || 'Event Organizer'],
              ].map(([icon, label, value]) => (
                <div key={label} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                  <span style={{ fontSize: '1.3rem' }}>{icon}</span>
                  <div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.15rem' }}>{label}</div>
                    <div style={{ color: 'var(--text-light)', fontWeight: 500 }}>{value}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card" style={{ padding: '1.75rem', marginBottom: '1.5rem' }}>
            <div className="flex-between" style={{ marginBottom: '0.75rem' }}>
              <h3>Capacity</h3>
              <span style={{ color: isFull ? 'var(--error)' : 'var(--success)', fontWeight: 700 }}>
                {event.registeredCount} / {event.capacity}
              </span>
            </div>
            <div className="event-capacity-bar" style={{ height: '8px', marginBottom: '0.5rem' }}>
              <div className="event-capacity-fill" style={{ width: `${pct}%`, background: isFull ? 'var(--error)' : undefined }} />
            </div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              {isFull ? '⚠️ Event is fully booked' : `${event.capacity - event.registeredCount} spots remaining`}
            </div>
          </div>

          {msg.text && <div className={`alert alert-${msg.type}`} style={{ marginBottom: '1rem' }}>{msg.text}</div>}

          {event.status !== 'cancelled' && event.status !== 'completed' && (
            <button
              id="register-btn"
              onClick={handleRegister}
              disabled={regLoading || (!isRegistered && isFull)}
              className={`btn w-full btn-lg ${isRegistered ? 'btn-danger' : 'btn-success'}`}
            >
              {regLoading ? '…' : isRegistered ? '✖ Unregister' : isFull ? 'Fully Booked' : '✅ Register Now'}
            </button>
          )}
          {!isAuthenticated && (
            <p style={{ textAlign: 'center', marginTop: '0.75rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              <Link to="/login">Sign in</Link> to register for this event
            </p>
          )}

          {event.tags?.length > 0 && (
            <div style={{ marginTop: '1.5rem' }}>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Tags</div>
              <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                {event.tags.map(t => <span key={t} className="tag">{t}</span>)}
              </div>
            </div>
          )}
        </div>
      </div>

      {showDeleteModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3 style={{ marginBottom: '0.75rem' }}>Delete Event?</h3>
            <p style={{ marginBottom: '1.5rem' }}>This action cannot be undone. All registrations for <strong style={{ color: 'var(--text-light)' }}>{event.title}</strong> will be lost.</p>
            <div className="flex gap-2">
              <button onClick={() => setShowDeleteModal(false)} className="btn btn-secondary flex-1">Cancel</button>
              <button onClick={handleDelete} className="btn btn-danger flex-1">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
