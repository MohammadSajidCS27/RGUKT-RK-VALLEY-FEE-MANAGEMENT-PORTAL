import { useState, useEffect } from 'react';
import API from '../api/axios';
import QueryCard from '../components/QueryCard';
import { HiOutlineXMark } from 'react-icons/hi2';

const ManageQueries = () => {
  const [queries, setQueries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [respondingTo, setRespondingTo] = useState(null);
  const [responseText, setResponseText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState(null);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchQueries();
  }, []);

  const fetchQueries = async () => {
    try {
      const res = await API.get('/queries');
      setQueries(res.data.queries);
    } catch (error) {
      console.error('Failed to fetch queries:', error);
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message, type) => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleRespond = async (e) => {
    e.preventDefault();
    if (!responseText.trim() || !respondingTo) return;

    try {
      setSubmitting(true);
      await API.put(`/queries/${respondingTo.id}`, { reply: responseText });
      showToast('Response sent successfully!', 'success');
      setRespondingTo(null);
      setResponseText('');
      fetchQueries();
    } catch (error) {
      showToast('Failed to send response.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredQueries = filter === 'all'
    ? queries
    : queries.filter(q => q.status === filter);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p className="loading-text">Loading queries...</p>
      </div>
    );
  }

  return (
    <div>
      {toast && <div className={`toast toast-${toast.type}`}>{toast.message}</div>}

      <div className="page-header">
        <h1>Manage Queries</h1>
        <p>{queries.filter(q => q.status === 'pending').length} pending queries need attention</p>
      </div>

      {/* Filter */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
        {['all', 'pending', 'answered'].map((f) => (
          <button
            key={f}
            className={`btn ${filter === f ? 'btn-primary' : 'btn-secondary'} btn-sm`}
            onClick={() => setFilter(f)}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
            {f !== 'all' && (
              <span style={{
                background: 'rgba(255,255,255,0.15)',
                borderRadius: 'var(--radius-full)',
                padding: '1px 8px',
                fontSize: '0.75rem',
                marginLeft: '4px',
              }}>
                {queries.filter(q => f === 'all' ? true : q.status === f).length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Query List */}
      {filteredQueries.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📭</div>
          <p>No {filter !== 'all' ? filter : ''} queries found.</p>
        </div>
      ) : (
        filteredQueries.map((query) => (
          <div key={query.id} style={{ position: 'relative' }}>
            <QueryCard query={query} showStudent />
            {query.status === 'pending' && (
              <div style={{ paddingLeft: '20px', marginBottom: '16px', marginTop: '-8px' }}>
                <button
                  className="btn btn-success btn-sm"
                  onClick={() => {
                    setRespondingTo(query);
                    setResponseText('');
                  }}
                >
                  Respond
                </button>
              </div>
            )}
          </div>
        ))
      )}

      {/* Respond Modal */}
      {respondingTo && (
        <div className="modal-overlay" onClick={() => setRespondingTo(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h2 style={{ margin: 0 }}>Respond to Query</h2>
              <button
                onClick={() => setRespondingTo(null)}
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '1.25rem' }}
              >
                <HiOutlineXMark />
              </button>
            </div>

            <div style={{
              background: 'var(--bg-elevated)',
              border: '1px solid var(--glass-border)',
              borderRadius: 'var(--radius-sm)',
              padding: '16px',
              marginBottom: '20px',
            }}>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '4px', fontWeight: 600, textTransform: 'uppercase' }}>
                From: {respondingTo.student?.user?.name}
              </p>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{respondingTo.message}</p>
            </div>

            <form onSubmit={handleRespond}>
              <div className="form-group">
                <label>Your Response</label>
                <textarea
                  className="form-input"
                  placeholder="Type your response here..."
                  value={responseText}
                  onChange={(e) => setResponseText(e.target.value)}
                  required
                  rows={4}
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setRespondingTo(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-success" disabled={submitting || !responseText.trim()}>
                  {submitting ? 'Sending...' : 'Send Response'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageQueries;
