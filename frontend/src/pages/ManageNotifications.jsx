import { useState, useEffect } from 'react';
import API from '../api/axios';
import { HiOutlineBell, HiOutlineUserGroup, HiOutlineEye } from 'react-icons/hi2';

const ManageNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    title: '',
    message: '',
    recipient_type: 'all',
  });
  const [toast, setToast] = useState(null);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await API.get('/notifications/all');
      setNotifications(res.data.notifications || []);
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message, type) => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      await API.post('/notifications', form);
      showToast('Notification sent successfully!', 'success');
      setShowModal(false);
      setForm({ title: '', message: '', recipient_type: 'all' });
      fetchNotifications();
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to send notification.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatNumber = (num) => {
    return num?.toLocaleString('en-IN') || 0;
  };

  return (
    <div>
      {toast && <div className={`toast toast-${toast.type}`}>{toast.message}</div>}

      <div className="page-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1>Notifications & Announcements</h1>
          <p>Send notifications to students and view sent announcements</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <HiOutlineBell />
          Send Notification
        </button>
      </div>

      {/* Stats */}
      <div className="stats-grid" style={{ marginBottom: '24px' }}>
        <div className="glass-card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ 
              background: 'var(--primary-light)', 
              borderRadius: 'var(--radius-sm)', 
              padding: '12px',
              color: 'var(--primary)'
            }}>
              <HiOutlineBell style={{ fontSize: '1.5rem' }} />
            </div>
            <div>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Total Sent</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                {notifications.length}
              </div>
            </div>
          </div>
        </div>

        <div className="glass-card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ 
              background: 'rgba(16, 185, 129, 0.1)', 
              borderRadius: 'var(--radius-sm)', 
              padding: '12px',
              color: 'var(--accent-emerald)'
            }}>
              <HiOutlineUserGroup style={{ fontSize: '1.5rem' }} />
            </div>
            <div>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Total Recipients</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                {formatNumber(notifications.reduce((sum, n) => sum + (n.recipients_count || 0), 0))}
              </div>
            </div>
          </div>
        </div>

        <div className="glass-card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ 
              background: 'rgba(245, 158, 11, 0.1)', 
              borderRadius: 'var(--radius-sm)', 
              padding: '12px',
              color: 'var(--accent-amber)'
            }}>
              <HiOutlineEye style={{ fontSize: '1.5rem' }} />
            </div>
            <div>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Total Read</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                {formatNumber(notifications.reduce((sum, n) => sum + (n.read_count || 0), 0))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Notifications Table */}
      <div className="data-table-container">
        <div className="data-table-header">
          <h2>Sent Notifications</h2>
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Message</th>
              <th>Sent To</th>
              <th>Recipients</th>
              <th>Read</th>
              <th>Sent By</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                  Loading...
                </td>
              </tr>
            ) : notifications.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                  No notifications sent yet.
                </td>
              </tr>
            ) : (
              notifications.map((n) => (
                <tr key={n.id}>
                  <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{n.title}</td>
                  <td>
                    <span style={{
                      maxWidth: '300px',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      display: 'inline-block',
                    }}>
                      {n.message}
                    </span>
                  </td>
                  <td>
                    <span className="badge badge-info">
                      {n.recipient_type === 'all' ? 'All Students' : n.recipient_type === 'students' ? 'All Students' : 'Specific'}
                    </span>
                  </td>
                  <td>{formatNumber(n.recipients_count)}</td>
                  <td>{formatNumber(n.read_count)}</td>
                  <td>{n.sender_name}</td>
                  <td style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                    {formatDate(n.created_at)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Create Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '500px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ margin: 0 }}>Send Notification</h2>
              <button 
                onClick={() => setShowModal(false)} 
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '1.25rem' }}
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Title</label>
                <input
                  type="text"
                  className="form-input"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Enter notification title"
                  required
                  maxLength={255}
                />
              </div>

              <div className="form-group">
                <label>Message</label>
                <textarea
                  className="form-input"
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Enter notification message"
                  required
                  rows={4}
                />
              </div>

              <div className="form-group">
                <label>Send To</label>
                <select
                  className="form-input"
                  value={form.recipient_type}
                  onChange={(e) => setForm({ ...form, recipient_type: e.target.value })}
                >
                  <option value="all">All Students</option>
                  <option value="students">All Students</option>
                </select>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                  Currently only "All Students" is supported. Specific recipients can be added later.
                </p>
              </div>

              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Sending...' : 'Send Notification'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageNotifications;
