import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import FeeCard from '../components/FeeCard';
import QueryCard from '../components/QueryCard';
import StatsCard from '../components/StatsCard';
import NotificationBell from '../components/NotificationBell';
import {
  HiOutlineCurrencyRupee,
  HiOutlineAcademicCap,
  HiOutlineChatBubbleLeftRight,
  HiOutlineCheckCircle,
  HiOutlinePaperAirplane,
  HiOutlineClock,
  HiOutlineUser,
  HiOutlineInbox,
  HiOutlineBell,
} from 'react-icons/hi2';

const StudentDashboard = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [feeData, setFeeData] = useState(null);
  const [queries, setQueries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [queryText, setQueryText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [scholarship, setScholarship] = useState(null);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [profileRes, feeRes, queriesRes, scholarshipRes, notificationsRes] = await Promise.all([
        API.get('/auth/me'),
        API.get('/fees/history'),
        API.get('/queries/my'),
        API.get('/scholarships/my'),
        API.get('/notifications/my'),
      ]);
      setProfile(profileRes.data);
      setFeeData(feeRes.data);
      setQueries(queriesRes.data.queries);
      setScholarship(scholarshipRes.data.scholarship);
      setNotifications(notificationsRes.data.notifications || []);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitQuery = async (e) => {
    e.preventDefault();
    if (!queryText.trim()) return;

    try {
      setSubmitting(true);
      await API.post('/queries', { message: queryText });
      setQueryText('');
      showToast('Query submitted successfully!', 'success');
      const queriesRes = await API.get('/queries/my');
      setQueries(queriesRes.data.queries);
    } catch (error) {
      showToast('Failed to submit query.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      await API.put(`/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => 
        n.id === id ? { ...n, is_read: true } : n
      ));
    } catch (error) {
      console.error('Failed to mark as read:', error);
    }
  };

  const showToast = (message, type) => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const formatCurrency = (amount) => {
    return '₹' + parseFloat(amount || 0).toLocaleString('en-IN');
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p className="loading-text">Loading your dashboard...</p>
      </div>
    );
  }

  const student = profile?.student;
  const currentYear = student?.year || 1;
  const summary = feeData?.summary || {};
  const fees = feeData?.fees || [];
  const payments = feeData?.payments || [];

  return (
    <div>
      {toast && <div className={`toast toast-${toast.type}`}>{toast.message}</div>}

      <div className="page-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1>Welcome back, {user?.name?.split(' ')[0]} 👋</h1>
          <p>{student?.course} — Year {student?.year}</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <NotificationBell />
        </div>
      </div>

      {/* Profile Quick View */}
      <div className="glass-card" style={{ marginBottom: '24px', padding: '16px' }}>
        <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <HiOutlineUser style={{ color: 'var(--primary)' }} />
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{student?.course}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <HiOutlineAcademicCap style={{ color: 'var(--primary)' }} />
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Year {student?.year}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <HiOutlineInbox style={{ color: 'var(--primary)' }} />
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{user?.email}</span>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
        <button 
          className={`btn ${activeTab === 'dashboard' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('dashboard')}
        >
          <HiOutlineCurrencyRupee />
          Dashboard
        </button>
        <button 
          className={`btn ${activeTab === 'history' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('history')}
        >
          <HiOutlineClock />
          Payment History
        </button>
        <button 
          className={`btn ${activeTab === 'notifications' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('notifications')}
        >
          <HiOutlineBell />
          Notifications
        </button>
        <button 
          className={`btn ${activeTab === 'queries' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('queries')}
        >
          <HiOutlineChatBubbleLeftRight />
          My Queries ({queries.filter(q => q.status === 'pending').length})
        </button>
      </div>

      {/* Dashboard Tab */}
      {activeTab === 'dashboard' && (
        <>
          {/* Stats */}
          <div className="stats-grid">
            <StatsCard
              icon={<HiOutlineCurrencyRupee />}
              label="Total Due"
              value={formatCurrency(summary.totalDue)}
              variant="amber"
            />
            <StatsCard
              icon={<HiOutlineCheckCircle />}
              label="Total Paid"
              value={formatCurrency(summary.totalPaid)}
              variant="emerald"
            />
            <StatsCard
              icon={<HiOutlineAcademicCap />}
              label="Current Year Fee"
              value={formatCurrency(fees.length > 0 ? fees[fees.length - 1].total_fee : 0)}
              variant="cyan"
            />
            <StatsCard
              icon={<HiOutlineClock />}
              label="Years Completed"
              value={fees.length}
              variant="primary"
            />
          </div>

          {/* Current Year Fee Card */}
          {fees.filter(f => f.year === currentYear).map(fee => (
            <FeeCard key={fee.id} fee={fee} scholarship={scholarship} />
          ))}

          {/* Query Section */}
          <div className="dashboard-grid" style={{ marginTop: '24px' }}>
            <div className="glass-card">
              <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '16px' }}>
                Raise a Query
              </h3>
              <form onSubmit={handleSubmitQuery}>
                <div className="form-group">
                  <textarea
                    className="form-input"
                    placeholder="Describe your query regarding fees, scholarships, or payments..."
                    value={queryText}
                    onChange={(e) => setQueryText(e.target.value)}
                    required
                  />
                </div>
                <button className="btn btn-primary" disabled={submitting || !queryText.trim()}>
                  <HiOutlinePaperAirplane />
                  {submitting ? 'Submitting...' : 'Submit Query'}
                </button>
              </form>
            </div>
          </div>
        </>
      )}

      {/* Payment History Tab */}
      {activeTab === 'history' && (
        <>
          {/* Year-wise Fee Summary Table (Year 1 to Current Year) */}
          <div className="data-table-container" style={{ marginBottom: '24px' }}>
            <div className="data-table-header">
              <h2>Year-wise Fee Details (Year 1 to Year {currentYear})</h2>
            </div>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Year</th>
                  <th>Tuition Fee</th>
                  <th>Working Days</th>
                  <th>Hostel Fee (Rate/Day)</th>
                  <th>Total Fee</th>
                  <th>Paid</th>
                  <th>Scholarship</th>
                  <th>Due</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                 {fees.filter(f => f.year >= 1 && f.year <= currentYear).map(fee => {
                   const ratePerDay = fee.working_days > 0 ? (fee.hostel_fee / fee.working_days).toFixed(2) : 0;
                   // Use the due_amount from the API which already has per-year scholarship applied
                   const due = parseFloat(fee.due_amount) || 0;
                   // Show scholarship amount only for the year it applies to
                   const scholarshipYear = scholarship?.year || 1;
                   const scholarshipDisplay = (fee.year === scholarshipYear) ? scholarship?.scholarship_amount || 0 : 0;
                   return (
                     <tr key={fee.id}>
                       <td style={{ fontWeight: 600 }}>Year {fee.year}</td>
                       <td>{formatCurrency(fee.tuition_fee)}</td>
                       <td>{fee.working_days || 0}</td>
                       <td>{formatCurrency(fee.hostel_fee)} <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>(₹{ratePerDay}/day)</span></td>
                       <td style={{ fontWeight: 600, color: 'var(--primary)' }}>{formatCurrency(fee.total_fee)}</td>
                       <td style={{ color: 'var(--accent-emerald)' }}>{formatCurrency(fee.paid_amount)}</td>
                       <td style={{ color: 'var(--accent-cyan)' }}>{formatCurrency(scholarshipDisplay)}</td>
                       <td style={{ color: due > 0 ? 'var(--accent-amber)' : 'var(--accent-emerald)' }}>
                         {formatCurrency(due)}
                       </td>
                       <td>
                         <span className={`badge ${due <= 0 ? 'badge-success' : 'badge-warning'}`}>
                           {due <= 0 ? 'Paid' : 'Due'}
                         </span>
                       </td>
                     </tr>
                   );
                 })}
                {fees.filter(f => f.year >= 1 && f.year <= currentYear).length === 0 && (
                  <tr>
                    <td colSpan={9} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                      No fee records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Payment Transactions */}
          <div className="data-table-container">
            <div className="data-table-header">
              <h2>Payment Transactions</h2>
            </div>
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Date</th>
                  <th>Bill No.</th>
                  <th>Amount Paid</th>
                  <th>Year</th>
                </tr>
              </thead>
              <tbody>
                {payments.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                      No payments recorded yet.
                    </td>
                  </tr>
                ) : (
                  payments.map((payment, index) => (
                    <tr key={payment.id}>
                      <td>{index + 1}</td>
                      <td>{formatDate(payment.payment_date)}</td>
                      <td style={{ color: 'var(--primary)', fontWeight: 600 }}>{payment.bill_number || 'PENDING'}</td>
                      <td style={{ fontWeight: 600, color: 'var(--accent-emerald)' }}>
                        {formatCurrency(payment.amount_paid)}
                      </td>
                      <td>Year {payment.year || '-'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          </>
        )}

        {/* Notifications Tab */}
        {activeTab === 'notifications' && (
          <div className="data-table-container">
            <div className="data-table-header">
              <h2>All Announcements</h2>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {loading ? (
                <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-muted)' }}>
                  Loading...
                </div>
              ) : notifications.length === 0 ? (
                <div style={{ 
                  textAlign: 'center', 
                  padding: '60px 20px', 
                  color: 'var(--text-muted)' 
                }}>
                  <HiOutlineBell style={{ fontSize: '3rem', marginBottom: '16px', opacity: 0.5 }} />
                  <p>No notifications yet.</p>
                </div>
              ) : (
                notifications.map((notification) => (
                  <div
                    key={notification.id}
                    onClick={() => !notification.is_read && handleMarkAsRead(notification.id)}
                    style={{
                      background: notification.is_read ? 'var(--bg-elevated)' : 'var(--bg-hover)',
                      border: '1px solid var(--glass-border)',
                      borderRadius: 'var(--radius-md)',
                      padding: '20px',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <h3 style={{ margin: 0, fontSize: '1.125rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                          {notification.title}
                        </h3>
                        {!notification.is_read && (
                          <span style={{
                            background: 'var(--primary)',
                            color: 'white',
                            fontSize: '0.7rem',
                            fontWeight: 600,
                            padding: '2px 8px',
                            borderRadius: '10px',
                            textTransform: 'uppercase',
                          }}>
                            New
                          </span>
                        )}
                      </div>
                      <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                        {formatDate(notification.created_at)}
                      </span>
                    </div>
                    <p style={{ 
                      margin: '0', 
                      fontSize: '0.9375rem', 
                      color: 'var(--text-secondary)',
                      lineHeight: '1.6',
                    }}>
                      {notification.message}
                    </p>
                    <div style={{ marginTop: '8px', fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                      From: {notification.sender_name}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Queries Tab */}
        {activeTab === 'queries' && (
        <>
          {/* Submit Query */}
          <div className="glass-card" style={{ marginBottom: '24px' }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '16px' }}>
              Raise a New Query
            </h3>
            <form onSubmit={handleSubmitQuery}>
              <div className="form-group">
                <textarea
                  className="form-input"
                  placeholder="Describe your query regarding fees, scholarships, or payments..."
                  value={queryText}
                  onChange={(e) => setQueryText(e.target.value)}
                  required
                />
              </div>
              <button className="btn btn-primary" disabled={submitting || !queryText.trim()}>
                <HiOutlinePaperAirplane />
                {submitting ? 'Submitting...' : 'Submit Query'}
              </button>
            </form>
          </div>

          {/* My Queries List */}
          <div>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '16px' }}>
              My Queries ({queries.length})
            </h3>
            {queries.length === 0 ? (
              <div className="empty-state">
                <p>No queries submitted yet.</p>
              </div>
            ) : (
              queries.map(query => (
                <QueryCard key={query.id} query={query} />
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default StudentDashboard;