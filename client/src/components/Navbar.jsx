import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { notificationService } from '../services/api';

export default function Navbar() {
  const { user, isAuthenticated, isOrganizer, logout } = useAuth();
  const navigate = useNavigate();
  const [showNotif, setShowNotif] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const notifRef = useRef(null);

  useEffect(() => {
    if (!isAuthenticated) return;
    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 30000);
    return () => clearInterval(interval);
  }, [isAuthenticated]);

  const fetchUnreadCount = async () => {
    try {
      const res = await notificationService.getUnreadCount();
      setUnreadCount(res.data.count);
    } catch {}
  };

  const openNotif = async () => {
    setShowNotif((v) => !v);
    if (!showNotif) {
      try {
        const res = await notificationService.getAll();
        setNotifications(res.data.notifications || []);
        setUnreadCount(0);
        await notificationService.markAllAsRead();
      } catch {}
    }
  };

  useEffect(() => {
    const handler = (e) => { if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotif(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = () => { logout(); navigate('/login'); };

  const timeAgo = (date) => {
    const diff = Date.now() - new Date(date).getTime();
    const m = Math.floor(diff / 60000);
    if (m < 1) return 'just now';
    if (m < 60) return `${m}m ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h ago`;
    return `${Math.floor(h / 24)}d ago`;
  };

  const notifIcon = { registration_confirmed: '✅', registration_cancelled: '❌', event_updated: '📝', event_cancelled: '🚫', event_reminder: '⏰' };

  return (
    <nav className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="navbar-brand">🎉 EventHub</Link>

        <div className="navbar-links">
          <NavLink to="/" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} end>Events</NavLink>
          {isAuthenticated && <NavLink to="/dashboard" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>Dashboard</NavLink>}
          {isOrganizer && <NavLink to="/events/create" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>+ Create</NavLink>}
        </div>

        <div className="navbar-actions">
          {isAuthenticated ? (
            <>
              <div ref={notifRef} style={{ position: 'relative' }}>
                <button className="notif-btn" onClick={openNotif} title="Notifications">
                  🔔
                  {unreadCount > 0 && <span className="notif-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>}
                </button>
                {showNotif && (
                  <div className="notif-panel">
                    <div className="notif-panel-header">
                      <h3 style={{ fontSize: '0.95rem' }}>Notifications</h3>
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{notifications.length} total</span>
                    </div>
                    <div style={{ maxHeight: '360px', overflowY: 'auto' }}>
                      {notifications.length === 0
                        ? <div className="notif-empty">No notifications yet</div>
                        : notifications.map((n) => (
                          <div key={n._id} className={`notif-item${!n.read ? ' unread' : ''}`}>
                            <div className="notif-item-title">{notifIcon[n.type] || '📌'} {n.title}</div>
                            <div className="notif-item-msg">{n.message}</div>
                            <div className="notif-item-time">{timeAgo(n.createdAt)}</div>
                          </div>
                        ))
                      }
                    </div>
                  </div>
                )}
              </div>
              <Link to="/profile" className="btn btn-secondary btn-sm">
                <div className="avatar" style={{ width: 24, height: 24, fontSize: '0.7rem' }}>
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
                {user?.name?.split(' ')[0]}
              </Link>
              <button onClick={handleLogout} className="btn btn-danger btn-sm">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-secondary btn-sm">Login</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
