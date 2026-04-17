import { useState, useEffect } from 'react';
import API from '../api/axios';
import { HiOutlineXMark } from 'react-icons/hi2';

const ManageScholarships = () => {
  const [scholarships, setScholarships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [amount, setAmount] = useState('');
  const [year, setYear] = useState('');
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    fetchScholarships();
  }, []);

  const fetchScholarships = async () => {
    try {
      const res = await API.get('/scholarships');
      setScholarships(res.data.scholarships);
    } catch (error) {
      console.error('Failed to fetch scholarships:', error);
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message, type) => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleEdit = (scholarship) => {
    setEditing(scholarship);
    setAmount(scholarship.scholarship_amount?.toString() || '0');
    setYear(scholarship.year?.toString() || '1');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const studentId = editing?.student_id;
    if (!studentId) return;

    try {
      setSaving(true);
      await API.put(`/scholarships/${studentId}`, {
        scholarship_amount: parseFloat(amount),
        year: parseInt(year),
      });
      showToast('Scholarship updated successfully!', 'success');
      setEditing(null);
      fetchScholarships();
    } catch (error) {
      showToast('Failed to update scholarship.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const formatCurrency = (amt) => {
    return '₹' + parseFloat(amt || 0).toLocaleString('en-IN');
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p className="loading-text">Loading scholarships...</p>
      </div>
    );
  }

  return (
    <div>
      {toast && <div className={`toast toast-${toast.type}`}>{toast.message}</div>}

      <div className="page-header">
        <h1>Manage Scholarships</h1>
        <p>Update scholarship amounts for students</p>
      </div>

      <div className="data-table-container">
        <div className="data-table-header">
          <h2>All Students</h2>
          <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
            {scholarships.filter(s => parseFloat(s.scholarship_amount) > 0).length} active scholarships
          </span>
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>Student Name</th>
              <th>Email</th>
              <th>Year</th>
              <th>Scholarship Amount</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {scholarships.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px' }}>
                  No students found.
                </td>
              </tr>
            ) : (
              scholarships.map((s) => (
                <tr key={s.id}>
                  <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                    {s.student?.user?.name || 'N/A'}
                  </td>
                  <td>{s.student?.user?.email || 'N/A'}</td>
                  <td>Year {s.year || 1}</td>
                  <td style={{ fontWeight: 600, color: 'var(--accent-cyan)' }}>
                    {formatCurrency(s.scholarship_amount)}
                  </td>
                  <td>
                    <span className={`badge ${parseFloat(s.scholarship_amount) > 0 ? 'badge-success' : 'badge-warning'}`}>
                      {parseFloat(s.scholarship_amount) > 0 ? 'Active' : 'None'}
                    </span>
                  </td>
                  <td>
                    <button className="btn btn-primary btn-sm" onClick={() => handleEdit(s)}>
                      Update
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Edit Modal */}
      {editing && (
        <div className="modal-overlay" onClick={() => setEditing(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ margin: 0 }}>Update Scholarship</h2>
              <button onClick={() => setEditing(null)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '1.25rem' }}>
                <HiOutlineXMark />
              </button>
            </div>

            <div style={{
              background: 'var(--bg-elevated)',
              borderRadius: 'var(--radius-sm)',
              padding: '16px',
              marginBottom: '20px',
              border: '1px solid var(--glass-border)',
            }}>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-primary)', fontWeight: 600 }}>
                {editing.student?.user?.name}
              </p>
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                {editing.student?.user?.email}
              </p>
            </div>

            <form onSubmit={handleSave}>
              <div className="form-group">
                <label>Year</label>
                <select
                  className="form-input"
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  required
                >
                  <option value="1">Year 1</option>
                  <option value="2">Year 2</option>
                  <option value="3">Year 3</option>
                  <option value="4">Year 4</option>
                  <option value="5">Year 5</option>
                  <option value="6">Year 6</option>
                </select>
              </div>
              <div className="form-group">
                <label>Scholarship Amount (₹)</label>
                <input
                  type="number"
                  className="form-input"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  min="0"
                  step="100"
                  placeholder="Enter scholarship amount"
                  required
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setEditing(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageScholarships;
