import { Link } from 'react-router-dom';

const CATEGORY_EMOJI = {
  conference: '🎤', workshop: '🔧', seminar: '📚',
  networking: '🤝', concert: '🎵', sports: '⚽', other: '🎯',
};

const STATUS_BADGE = {
  upcoming: 'badge-success', ongoing: 'badge-info',
  completed: 'badge-grey', cancelled: 'badge-danger',
};

export default function EventCard({ event }) {
  const pct = event.capacity > 0 ? Math.min(100, Math.round((event.registeredCount / event.capacity) * 100)) : 0;
  const isFull = event.registeredCount >= event.capacity;
  const spotsLeft = event.capacity - event.registeredCount;

  return (
    <div className="event-card card-hover">
      <div className="event-card-img-placeholder">
        {CATEGORY_EMOJI[event.category] || '🎯'}
      </div>
      <div className="event-card-body">
        <div className="event-card-meta">
          <span className={`badge badge-primary`}>{event.category}</span>
          <span className={`badge ${STATUS_BADGE[event.status] || 'badge-grey'}`}>{event.status}</span>
        </div>
        <div className="event-card-title">{event.title}</div>
        <div className="event-card-desc">{event.description}</div>
        <div className="event-card-info">
          <div className="event-card-info-row"><span>📅</span><span>{new Date(event.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} · {event.time}</span></div>
          <div className="event-card-info-row"><span>📍</span><span>{event.location}</span></div>
          <div className="event-card-info-row">
            <span>👥</span>
            <span style={{ color: isFull ? 'var(--error)' : 'inherit' }}>
              {isFull ? 'Fully booked' : `${spotsLeft} spots left`} ({event.registeredCount}/{event.capacity})
            </span>
          </div>
        </div>
        <div className="event-capacity-bar">
          <div className="event-capacity-fill" style={{ width: `${pct}%`, background: isFull ? 'var(--error)' : undefined }} />
        </div>
        <Link to={`/events/${event._id}`} className="btn btn-primary w-full">View Details</Link>
      </div>
    </div>
  );
}
