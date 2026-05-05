import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { registrationService, notificationService, eventService } from '../services/api';

const CATEGORY_EMOJI = { conference:'🎤',workshop:'🔧',seminar:'📚',networking:'🤝',concert:'🎵',sports:'⚽',other:'🎯' };

export default function Dashboard() {
  const { user, isOrganizer } = useAuth();
  const [registrations, setRegistrations] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [myEvents, setMyEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('events');

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [regRes, notifRes] = await Promise.all([
        registrationService.getUserRegistrations(),
        notificationService.getAll(),
      ]);
      setRegistrations(regRes.data.registrations || []);
      setNotifications(notifRes.data.notifications || []);

      if (isOrganizer) {
        const evRes = await eventService.getAll({ limit: 100 });
        const all = evRes.data.events || [];
        setMyEvents(all.filter(ev => ev.organizerId === user?.id));
      }
    } catch (err) {
      console.error(err);
    } finally { setLoading(false); }
  };

  const handleUnregister = async (eventId) => {
    try {
      await registrationService.unregister(eventId);
      setRegistrations(r => r.filter(reg => reg.eventId !== eventId));
    } catch (err) { alert(err.response?.data?.message || 'Failed'); }
  };

  const markRead = async (id) => {
    try {
      await notificationService.markAsRead(id);
      setNotifications(ns => ns.map(n => n._id === id ? { ...n, read: true } : n));
    } catch {}
  };

  const notifIcon = { registration_confirmed:'✅',registration_cancelled:'❌',event_updated:'📝',event_cancelled:'🚫',event_reminder:'⏰' };
  const unread = notifications.filter(n => !n.read).length;

  const tabs = [
    { key: 'events', label: `My Registrations (${registrations.length})` },
    { key: 'notifications', label: `Notifications${unread > 0 ? ` (${unread})` : ''}` },
    ...(isOrganizer ? [{ key: 'myevents', label: `My Events (${myEvents.length})` }] : []),
  ];

  return (
    <div>
      <div className="page-hero">
        <div className="container">
          <h1>Dashboard 📊</h1>
          <p>Welcome back, <strong style={{ color: 'var(--text-light)' }}>{user?.name}</strong>! Here's your activity overview.</p>
        </div>
      </div>

      <div className="container page">
        {/* STATS ROW */}
        <div className="grid-4 mb-3">
          {[
            { icon: '🎟️', color: 'purple', value: registrations.length, label: 'Registered Events' },
            { icon: '🔔', color: 'pink', value: unread, label: 'Unread Notifications' },
            ...(isOrganizer ? [
              { icon: '📅', color: 'green', value: myEvents.length, label: 'My Events' },
              { icon: '👥', color: 'blue', value: myEvents.reduce((a, e) => a + e.registeredCount, 0), label: 'Total Attendees' },
            ] : [
              { icon: '👤', color: 'green', value: user?.role, label: 'Account Role' },
              { icon: '✅', color: 'blue', value: notifications.filter(n=>n.type==='registration_confirmed').length, label: 'Confirmations' },
            ]),
          ].map((s, i) => (
            <div key={i} className="stat-card">
              <div className={`stat-icon ${s.color}`}>{s.icon}</div>
              <div>
                <div className="stat-value">{s.value}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* TABS */}
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border)', paddingBottom: '0' }}>
          {tabs.map(t => (
            <button key={t.key} onClick={() => setActiveTab(t.key)}
              className="btn btn-sm"
              style={{ borderRadius: '8px 8px 0 0', background: activeTab === t.key ? 'var(--primary)' : 'transparent', color: activeTab === t.key ? 'white' : 'var(--text-muted)', border: 'none', paddingBottom: '0.75rem' }}>
              {t.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="loader-wrap"><div className="spinner"></div></div>
        ) : activeTab === 'events' ? (
          registrations.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">🎟️</span>
              <h3>No registrations yet</h3>
              <p>Browse events and register to see them here</p>
              <Link to="/" className="btn btn-primary mt-2">Browse Events</Link>
            </div>
          ) : (
            <div className="grid-3">
              {registrations.map(reg => (
                <div key={reg._id} className="card card-hover">
                  <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>{CATEGORY_EMOJI['other']}</div>
                  <h3 style={{ marginBottom: '0.4rem', fontSize: '1rem' }}>{reg.eventTitle}</h3>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
                    📅 {new Date(reg.eventDate).toLocaleDateString('en-IN', { day:'numeric',month:'short',year:'numeric' })}
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>📍 {reg.eventLocation}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                    Registered: {new Date(reg.createdAt).toLocaleDateString()}
                  </div>
                  <div className="flex gap-2">
                    <Link to={`/events/${reg.eventId}`} className="btn btn-secondary btn-sm flex-1">View</Link>
                    <button onClick={() => handleUnregister(reg.eventId)} className="btn btn-danger btn-sm flex-1">Cancel</button>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : activeTab === 'notifications' ? (
          notifications.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">🔔</span>
              <h3>No notifications</h3>
              <p>You'll see notifications here when you register for events</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {notifications.map(n => (
                <div key={n._id} className={`card${!n.read ? ' unread' : ''}`}
                  style={{ padding: '1rem 1.25rem', cursor: 'pointer', borderLeft: !n.read ? '3px solid var(--primary)' : undefined }}
                  onClick={() => !n.read && markRead(n._id)}>
                  <div className="flex-between">
                    <div style={{ fontWeight: 600, color: 'var(--text-light)', fontSize: '0.9rem' }}>
                      {notifIcon[n.type] || '📌'} {n.title}
                    </div>
                    {!n.read && <span className="badge badge-primary" style={{ fontSize: '0.65rem' }}>NEW</span>}
                  </div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>{n.message}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.4rem' }}>
                    {new Date(n.createdAt).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          )
        ) : (
          myEvents.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">📅</span>
              <h3>No events created yet</h3>
              <Link to="/events/create" className="btn btn-primary mt-2">Create Event</Link>
            </div>
          ) : (
            <div className="grid-3">
              {myEvents.map(ev => (
                <div key={ev._id} className="card card-hover">
                  <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>{CATEGORY_EMOJI[ev.category]}</div>
                  <span className={`badge badge-${ev.status === 'upcoming' ? 'success' : 'grey'}`} style={{ marginBottom: '0.75rem', display:'inline-flex' }}>{ev.status}</span>
                  <h3 style={{ marginBottom: '0.4rem', fontSize: '1rem' }}>{ev.title}</h3>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>📅 {new Date(ev.date).toLocaleDateString()}</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>👥 {ev.registeredCount}/{ev.capacity} registered</div>
                  <div className="event-capacity-bar" style={{ marginBottom: '1rem' }}>
                    <div className="event-capacity-fill" style={{ width: `${Math.round((ev.registeredCount/ev.capacity)*100)}%` }} />
                  </div>
                  <div className="flex gap-2">
                    <Link to={`/events/${ev._id}`} className="btn btn-secondary btn-sm flex-1">View</Link>
                    <Link to={`/events/${ev._id}/edit`} className="btn btn-primary btn-sm flex-1">Edit</Link>
                  </div>
                </div>
              ))}
            </div>
          )
        )}
      </div>
    </div>
  );
}
