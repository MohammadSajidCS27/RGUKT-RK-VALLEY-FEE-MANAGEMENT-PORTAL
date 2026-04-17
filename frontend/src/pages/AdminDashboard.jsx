import { useState, useEffect } from 'react';
import API from '../api/axios';
import StatsCard from '../components/StatsCard';
import {
  HiOutlineUserGroup,
  HiOutlineCurrencyRupee,
  HiOutlineChatBubbleLeftRight,
  HiOutlineAcademicCap,
  HiOutlineCheckCircle,
  HiOutlineExclamationTriangle,
  HiOutlineBanknotes,
  HiOutlineChartBar,
} from 'react-icons/hi2';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await API.get('/admin/stats');
      setStats(res.data);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return '₹' + parseFloat(amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 0 });
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p className="loading-text">Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h1>Admin Dashboard</h1>
        <p>Overview of the university fee management system</p>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <StatsCard
          icon={<HiOutlineUserGroup />}
          label="Total Students"
          value={stats?.totalStudents || 0}
          variant="primary"
        />
        <StatsCard
          icon={<HiOutlineBanknotes />}
          label="Total Fees"
          value={formatCurrency(stats?.totalFees || 0)}
          variant="violet"
        />
        <StatsCard
          icon={<HiOutlineCurrencyRupee />}
          label="Total Collected"
          value={formatCurrency(stats?.totalCollected || 0)}
          variant="emerald"
        />
        <StatsCard
          icon={<HiOutlineExclamationTriangle />}
          label="Total Due"
          value={formatCurrency(stats?.totalDue || 0)}
          variant="amber"
        />
        <StatsCard
          icon={<HiOutlineAcademicCap />}
          label="Scholarships Given"
          value={formatCurrency(stats?.totalScholarships || 0)}
          variant="cyan"
        />
        <StatsCard
          icon={<HiOutlineChatBubbleLeftRight />}
          label="Total Queries"
          value={stats?.totalQueries || 0}
          variant="rose"
        />
      </div>

      {/* Charts Section */}
      <div className="dashboard-grid">
        {/* Collection Overview */}
        <div className="glass-card">
          <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '24px' }}>
            Collection Overview
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Total Fees Bar */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>Total Fees</span>
                <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-primary)' }}>{formatCurrency(stats?.totalFees)}</span>
              </div>
              <div style={{ height: '10px', background: 'var(--bg-elevated)', borderRadius: '5px' }}>
                <div style={{ height: '100%', width: '100%', background: 'var(--gradient-primary)', borderRadius: '5px' }} />
              </div>
            </div>
            {/* Collected Bar */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>Collected</span>
                <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--accent-emerald)' }}>{formatCurrency(stats?.totalCollected)}</span>
              </div>
              <div style={{ height: '10px', background: 'var(--bg-elevated)', borderRadius: '5px' }}>
                <div style={{
                  height: '100%',
                  width: `${stats?.totalFees > 0 ? (stats.totalCollected / stats.totalFees * 100) : 0}%`,
                  background: 'linear-gradient(135deg, #10B981, #059669)',
                  borderRadius: '5px',
                  transition: 'width 0.6s ease-out',
                }} />
              </div>
            </div>
            {/* Due Bar */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>Due</span>
                <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--accent-amber)' }}>{formatCurrency(stats?.totalDue)}</span>
              </div>
              <div style={{ height: '10px', background: 'var(--bg-elevated)', borderRadius: '5px' }}>
                <div style={{
                  height: '100%',
                  width: `${stats?.totalFees > 0 ? (stats.totalDue / stats.totalFees * 100) : 0}%`,
                  background: 'var(--gradient-warm)',
                  borderRadius: '5px',
                  transition: 'width 0.6s ease-out',
                }} />
              </div>
            </div>
            {/* Scholarships */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>Scholarships</span>
                <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--accent-cyan)' }}>{formatCurrency(stats?.totalScholarships)}</span>
              </div>
              <div style={{ height: '10px', background: 'var(--bg-elevated)', borderRadius: '5px' }}>
                <div style={{
                  height: '100%',
                  width: `${stats?.totalFees > 0 ? (stats.totalScholarships / stats.totalFees * 100) : 0}%`,
                  background: 'var(--gradient-accent)',
                  borderRadius: '5px',
                  transition: 'width 0.6s ease-out',
                }} />
              </div>
            </div>
          </div>
        </div>

        {/* Query Overview */}
        <div className="glass-card">
          <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '24px' }}>
            Query Overview
          </h3>
          <div style={{ display: 'flex', gap: '16px', marginBottom: '24px' }}>
            <div style={{
              flex: 1,
              background: 'rgba(245, 158, 11, 0.08)',
              borderRadius: 'var(--radius-md)',
              padding: '24px',
              textAlign: 'center',
            }}>
              <HiOutlineExclamationTriangle style={{ fontSize: '1.5rem', color: 'var(--accent-amber)', marginBottom: '8px' }} />
              <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--accent-amber)' }}>{stats?.pendingQueries || 0}</div>
              <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginTop: '4px' }}>Pending</div>
            </div>
            <div style={{
              flex: 1,
              background: 'rgba(16, 185, 129, 0.08)',
              borderRadius: 'var(--radius-md)',
              padding: '24px',
              textAlign: 'center',
            }}>
              <HiOutlineCheckCircle style={{ fontSize: '1.5rem', color: 'var(--accent-emerald)', marginBottom: '8px' }} />
              <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--accent-emerald)' }}>{stats?.resolvedQueries || 0}</div>
              <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginTop: '4px' }}>Resolved</div>
            </div>
          </div>
          {/* Resolution rate */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>Resolution Rate</span>
              <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                {stats?.totalQueries > 0 ? ((stats.resolvedQueries / stats.totalQueries) * 100).toFixed(0) : 0}%
              </span>
            </div>
            <div style={{ height: '8px', background: 'var(--bg-elevated)', borderRadius: '4px' }}>
              <div style={{
                height: '100%',
                width: `${stats?.totalQueries > 0 ? (stats.resolvedQueries / stats.totalQueries * 100) : 0}%`,
                background: 'linear-gradient(135deg, #10B981, #00D4FF)',
                borderRadius: '4px',
                transition: 'width 0.6s ease-out',
              }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
