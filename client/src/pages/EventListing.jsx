import { useState, useEffect } from 'react';
import { eventService } from '../services/api';
import EventCard from '../components/EventCard';

const CATEGORIES = ['all', 'conference', 'workshop', 'seminar', 'networking', 'concert', 'sports', 'other'];

export default function EventListing() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({ category: 'all', search: '', date: '' });
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => { fetchEvents(); }, [page, filters]);

  const fetchEvents = async () => {
    setLoading(true); setError('');
    try {
      const params = { page, limit: 9 };
      if (filters.category !== 'all') params.category = filters.category;
      if (filters.search) params.search = filters.search;
      if (filters.date) params.date = filters.date;
      const res = await eventService.getAll(params);
      setEvents(res.data.events || []);
      setTotalPages(res.data.pages || 1);
      setTotal(res.data.total || 0);
    } catch (err) {
      setError('Failed to load events.');
    } finally { setLoading(false); }
  };

  const handleFilter = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
    setPage(1);
  };

  return (
    <div>
      <div className="page-hero">
        <div className="container">
          <h1>Discover Events 🎯</h1>
          <p>Find and join amazing events happening around you</p>
        </div>
      </div>
      <div className="container page">
        <div className="filters-bar">
          <div className="form-group">
            <label className="form-label">Search</label>
            <input id="search-input" name="search" type="text" className="form-control" placeholder="Search events…" value={filters.search} onChange={handleFilter} />
          </div>
          <div className="form-group">
            <label className="form-label">Category</label>
            <select id="category-filter" name="category" className="form-control" value={filters.category} onChange={handleFilter}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c === 'all' ? 'All Categories' : c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Date</label>
            <input id="date-filter" name="date" type="date" className="form-control" value={filters.date} onChange={handleFilter} />
          </div>
          {(filters.search || filters.date || filters.category !== 'all') && (
            <button className="btn btn-secondary btn-sm" onClick={() => { setFilters({ category: 'all', search: '', date: '' }); setPage(1); }}>Clear</button>
          )}
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {loading ? (
          <div className="loader-wrap"><div className="spinner"></div></div>
        ) : events.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">🔍</span>
            <h3>No events found</h3>
            <p>Try adjusting your filters or check back later</p>
          </div>
        ) : (
          <>
            <div style={{ marginBottom: '1rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Showing {events.length} of {total} events
            </div>
            <div className="grid-3">
              {events.map((ev) => <EventCard key={ev._id} event={ev} />)}
            </div>
            {totalPages > 1 && (
              <div className="pagination">
                <button className="page-btn" onClick={() => setPage(p => p - 1)} disabled={page === 1}>‹</button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button key={p} className={`page-btn${p === page ? ' active' : ''}`} onClick={() => setPage(p)}>{p}</button>
                ))}
                <button className="page-btn" onClick={() => setPage(p => p + 1)} disabled={page === totalPages}>›</button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
