import { useState, useEffect } from 'react';
import API from '../api/axios';
import { 
  HiOutlineCurrencyRupee, 
  HiOutlinePaperAirplane,
  HiOutlineAcademicCap,
  HiOutlineUsers,
  HiOutlineCog,
} from 'react-icons/hi2';

const ManageFeeSettings = () => {
  const [settings, setSettings] = useState({
    1: { hostelFeePerDay: 0, tuitionFee: 0, workingDays: 0 },
    2: { hostelFeePerDay: 0, tuitionFee: 0, workingDays: 0 },
    3: { hostelFeePerDay: 0, tuitionFee: 0, workingDays: 0 },
    4: { hostelFeePerDay: 0, tuitionFee: 0, workingDays: 0 },
    5: { hostelFeePerDay: 0, tuitionFee: 0, workingDays: 0 },
    6: { hostelFeePerDay: 0, tuitionFee: 0, workingDays: 0 },
  });
  const [semester, setSemester] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [sending, setSending] = useState(false);
  const [toast, setToast] = useState(null);
  const [activeTab, setActiveTab] = useState('batch-fees');
  const [selectedYear, setSelectedYear] = useState(1);
  const [sendingYear, setSendingYear] = useState('');

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const res = await API.get('/admin/fee-settings');
      const data = res.data;
      setSettings(data.settings || settings);
      setSemester(data.semester || '');
    } catch (error) {
      console.error('Failed to fetch settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message, type) => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleWorkingDaysUpdate = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const res = await API.put('/admin/working-days', { 
        working_days: parseInt(workingDays),
        year: parseInt(semester) || 1
      });
      showToast(res.data.message, 'success');
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to update.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleBatchFeeUpdate = async (year) => {
    try {
      setSaving(true);
      const batchSettings = settings[year];
      if (!batchSettings.tuitionFee || !batchSettings.hostelFeePerDay || !batchSettings.workingDays) {
        showToast('Please fill in all fields.', 'error');
        setSaving(false);
        return;
      }
      const res = await API.put('/admin/batch-fee-settings', {
        year: year,
        hostel_fee_per_day: parseFloat(batchSettings.hostelFeePerDay),
        tuition_fee: parseFloat(batchSettings.tuitionFee),
        working_days: parseInt(batchSettings.workingDays),
      });
      showToast(res.data.message, 'success');
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to update.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSendEmails = async (sendAll = true) => {
    try {
      setSending(true);
      const res = await API.post('/admin/send-fee-dues', { sendAll });
      showToast(res.data.message, 'success');
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.response?.data?.error?.[0] || 'Failed to send emails. Please check server logs for details.';
      showToast(errorMessage, 'error');
    } finally {
      setSending(false);
    }
  };

  const totalFeePreview = (year) => {
    const s = settings[year];
    const days = parseInt(s?.workingDays || 0);
    return (parseFloat(s?.tuitionFee || 0) + (parseFloat(s?.hostelFeePerDay || 0) * days)).toLocaleString('en-IN');
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p className="loading-text">Loading settings...</p>
      </div>
    );
  }

  return (
    <div>
      {toast && <div className={`toast toast-${toast.type}`}>{toast.message}</div>}

      <div className="page-header">
        <h1>Fee Management</h1>
        <p>Configure working days, fees per batch, and send notifications</p>
      </div>

      {/* Tab Navigation */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
        <button 
          className={`btn ${activeTab === 'batch-fees' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('batch-fees')}
        >
          <HiOutlineCog />
          Batch Config
        </button>
        <button 
          className={`btn ${activeTab === 'notifications' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('notifications')}
        >
          <HiOutlinePaperAirplane />
          Send Emails
        </button>
      </div>

      {/* Batch Fees Tab - includes working days, tuition, hostel fees */}
      {activeTab === 'batch-fees' && (
        <div>
          {/* Year Selector */}
          <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', flexWrap: 'wrap' }}>
            {[1,2,3,4,5,6].map(year => (
              <button
                key={year}
                className={`btn ${selectedYear === year ? 'btn-primary' : 'btn-secondary'} btn-sm`}
                onClick={() => setSelectedYear(year)}
              >
                Year {year}
              </button>
            ))}
          </div>

          {/* Selected Year Form */}
          <div className="glass-card" style={{ maxWidth: '600px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
              <div style={{
                width: '48px', height: '48px',
                background: 'rgba(108, 99, 255, 0.15)',
                borderRadius: 'var(--radius-md)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '1.25rem', color: 'var(--primary)',
              }}>
                <HiOutlineUsers />
              </div>
              <div>
                <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  Year {selectedYear} - Fee Settings
                </h3>
                <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                  Set tuition fee and hostel fee per day
                </p>
              </div>
            </div>

            <div className="form-group">
              <label>Tuition Fee (₹)</label>
              <input
                type="number"
                className="form-input"
                value={settings[selectedYear]?.tuitionFee || 0}
                onChange={(e) => setSettings({
                  ...settings,
                  [selectedYear]: { ...settings[selectedYear], tuitionFee: e.target.value }
                })}
                min="0" step="100"
              />
            </div>

            <div className="form-group">
              <label>Working Days</label>
              <input
                type="number"
                className="form-input"
                value={settings[selectedYear]?.workingDays || ''}
                onChange={(e) => setSettings({
                  ...settings,
                  [selectedYear]: { ...settings[selectedYear], workingDays: e.target.value }
                })}
                min="0" max="365"
                placeholder="Enter working days"
              />
            </div>

            <div className="form-group">
              <label>Hostel Fee Per Day (₹)</label>
              <input
                type="number"
                className="form-input"
                value={settings[selectedYear]?.hostelFeePerDay || 0}
                onChange={(e) => setSettings({
                  ...settings,
                  [selectedYear]: { ...settings[selectedYear], hostelFeePerDay: e.target.value }
                })}
                min="0" step="10"
              />
            </div>

            <div style={{
              background: 'var(--bg-elevated)',
              border: '1px solid var(--glass-border)',
              borderRadius: 'var(--radius-md)',
              padding: '16px',
              marginBottom: '20px',
            }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase', fontWeight: 600 }}>
                Preview ({settings[selectedYear]?.workingDays || 0} days)
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Tuition Fee</span>
                <span style={{ fontWeight: 600 }}>₹{parseFloat(settings[selectedYear]?.tuitionFee || 0).toLocaleString('en-IN')}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Hostel Fee</span>
                <span style={{ fontWeight: 600 }}>₹{(parseFloat(settings[selectedYear]?.hostelFeePerDay || 0) * (settings[selectedYear]?.workingDays || 0)).toLocaleString('en-IN')}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--glass-border)', paddingTop: '8px', marginTop: '8px' }}>
                <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Total</span>
                <span style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--primary)' }}>₹{totalFeePreview(selectedYear)}</span>
              </div>
            </div>

            <button className="btn btn-primary" onClick={() => handleBatchFeeUpdate(selectedYear)} disabled={saving}>
              {saving ? 'Saving...' : `Update Year ${selectedYear} Fees`}
            </button>
          </div>
        </div>
      )}

      {/* Notifications Tab */}
      {activeTab === 'notifications' && (
        <div>
          <div className="glass-card" style={{ maxWidth: '600px', marginBottom: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
              <div style={{
                width: '48px', height: '48px',
                background: 'rgba(16, 185, 129, 0.15)',
                borderRadius: 'var(--radius-md)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '1.25rem', color: 'var(--accent-emerald)',
              }}>
                <HiOutlinePaperAirplane />
              </div>
              <div>
                <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  Send Fee Notifications
                </h3>
                <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                  Send fee due emails to students
                </p>
              </div>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '8px', display: 'block' }}>
                Select Batch (Optional)
              </label>
              <select 
                className="form-input"
                value={sendingYear}
                onChange={(e) => setSendingYear(e.target.value)}
                style={{ maxWidth: '200px' }}
              >
                <option value="">All Batches</option>
                <option value="1">Year 1</option>
                <option value="2">Year 2</option>
                <option value="3">Year 3</option>
                <option value="4">Year 4</option>
                <option value="5">Year 5</option>
                <option value="6">Year 6</option>
              </select>
            </div>

            <button 
              className="btn btn-success" 
              onClick={() => handleSendEmails(!sendingYear)}
              disabled={sending}
            >
              <HiOutlinePaperAirplane />
              {sending ? 'Sending...' : `Send to ${sendingYear ? `Year ${sendingYear}` : 'All Students'}`}
            </button>
          </div>

          {/* Quick Stats */}
          <div className="stats-grid" style={{ maxWidth: '800px' }}>
            {[1,2,3,4,5,6].map(year => (
              <div key={year} className="glass-card" style={{ padding: '16px' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '4px', textTransform: 'uppercase' }}>
                  Year {year}
                </div>
                <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  ₹{totalFeePreview(year)}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Tuition: ₹{parseFloat(settings[year]?.tuitionFee || 0).toLocaleString('en-IN')}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageFeeSettings;