import { useState, useEffect } from 'react';
import API from '../api/axios';
import { HiOutlineCalendarDays } from 'react-icons/hi2';

const ManageWorkingDays = () => {
  const [workingDays, setWorkingDays] = useState('');
  const [currentDays, setCurrentDays] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    fetchCurrentDays();
  }, []);

  const fetchCurrentDays = async () => {
    try {
      setLoading(true);
      // Get fees to determine current working days
      const res = await API.get('/fees');
      const fees = res.data.fees;
      if (fees && fees.length > 0) {
        setCurrentDays(fees[0].working_days || 0);
        setWorkingDays(fees[0].working_days?.toString() || '0');
      } else {
        // No students/fees yet
        setCurrentDays(0);
        setWorkingDays('0');
      }
    } catch (error) {
      console.error('Failed to fetch:', error);
      showToast('Failed to load current working days.', 'error');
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
    const days = parseInt(workingDays);
    if (isNaN(days) || days < 0) {
      showToast('Please enter a valid number of days.', 'error');
      return;
    }

    try {
      setSaving(true);
      const res = await API.put('/admin/working-days', { working_days: days });
      showToast(res.data.message, 'success');
      setCurrentDays(days);
    } catch (error) {
      showToast('Failed to update working days.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const hostelFeePreview = parseInt(workingDays || 0) * 110;

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p className="loading-text">Loading...</p>
      </div>
    );
  }

  return (
    <div>
      {toast && <div className={`toast toast-${toast.type}`}>{toast.message}</div>}

      <div className="page-header">
        <h1>Working Days Management</h1>
        <p>Update working days to recalculate hostel fees for all students</p>
      </div>

      <div className="dashboard-grid">
        <div className="glass-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
            <div style={{
              width: '48px',
              height: '48px',
              background: 'rgba(108, 99, 255, 0.15)',
              borderRadius: 'var(--radius-md)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.25rem',
              color: 'var(--primary)',
            }}>
              <HiOutlineCalendarDays />
            </div>
            <div>
              <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                Update Working Days
              </h3>
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                Current: <strong style={{ color: 'var(--primary)' }}>{currentDays} days</strong>
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Number of Working Days</label>
              <input
                type="number"
                className="form-input"
                value={workingDays}
                onChange={(e) => setWorkingDays(e.target.value)}
                min="0"
                max="365"
                placeholder="Enter working days"
                required
              />
            </div>

            {/* Preview */}
            <div style={{
              background: 'var(--bg-elevated)',
              border: '1px solid var(--glass-border)',
              borderRadius: 'var(--radius-md)',
              padding: '16px',
              marginBottom: '20px',
            }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.04em', fontWeight: 600 }}>
                Preview
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Hostel Fee per student</span>
                <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--accent-cyan)' }}>
                  {workingDays} × ₹110 = ₹{hostelFeePreview.toLocaleString('en-IN')}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Tuition + Hostel</span>
                <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                  ₹50,500 + ₹{hostelFeePreview.toLocaleString('en-IN')} = ₹{(50500 + hostelFeePreview).toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <button className="btn btn-primary" disabled={saving}>
              {saving ? 'Updating...' : 'Update Working Days'}
            </button>
          </form>
        </div>

        <div className="glass-card">
          <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '16px' }}>
            How it works
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', gap: '12px' }}>
              <div style={{
                width: '32px', height: '32px', borderRadius: 'var(--radius-full)',
                background: 'rgba(108, 99, 255, 0.15)', color: 'var(--primary)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '0.8125rem', fontWeight: 700, flexShrink: 0,
              }}>1</div>
              <div>
                <p style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>Set Working Days</p>
                <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>Enter the total number of working days for the semester.</p>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '12px' }}>
              <div style={{
                width: '32px', height: '32px', borderRadius: 'var(--radius-full)',
                background: 'rgba(0, 212, 255, 0.15)', color: 'var(--accent-cyan)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '0.8125rem', fontWeight: 700, flexShrink: 0,
              }}>2</div>
              <div>
                <p style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>Hostel Fee Calculated</p>
                <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>Hostel fee = ₹110 × Working Days, applied to all students.</p>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '12px' }}>
              <div style={{
                width: '32px', height: '32px', borderRadius: 'var(--radius-full)',
                background: 'rgba(16, 185, 129, 0.15)', color: 'var(--accent-emerald)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '0.8125rem', fontWeight: 700, flexShrink: 0,
              }}>3</div>
              <div>
                <p style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>Fees Recalculated</p>
                <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>Total fees and due amounts automatically update for all students.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ManageWorkingDays;
