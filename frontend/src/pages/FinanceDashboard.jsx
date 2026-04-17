import { useState, useEffect } from 'react';
import API from '../api/axios';
import StatsCard from '../components/StatsCard';
import {
  HiOutlineCreditCard,
  HiOutlineCurrencyRupee,
  HiOutlineBanknotes,
  HiOutlineExclamationTriangle,
  HiOutlineArrowDownTray,
} from 'react-icons/hi2';

const FinanceDashboard = () => {
  const [payments, setPayments] = useState([]);
  const [fees, setFees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [paymentsRes, feesRes] = await Promise.all([
        API.get('/payments'),
        API.get('/fees'),
      ]);
      setPayments(paymentsRes.data.payments);
      setFees(feesRes.data.fees);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadReport = async () => {
    try {
      setDownloading(true);
      console.log('Fetching report...');
      const res = await API.get('/fees/report');
      console.log('Report response:', res.data);
      const { report } = res.data;

      if (!report || report.length === 0) {
        alert('No data available for report.');
        setDownloading(false);
        return;
      }

      const csvContent = [
        ['Student Name', 'Student ID', 'Branch', 'Year', 'Total Fee', 'Total Paid', 'Total Due', 'Status'].join(','),
        ...report.map(r => [
          `"${r.student_name}"`,
          r.student_id || '',
          r.branch || '',
          r.current_year || '',
          r.total_fee || 0,
          r.total_paid || 0,
          r.total_due || 0,
          r.status || 'Due'
        ].join(','))
      ].join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `fee_report_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      alert('Report downloaded successfully!');
    } catch (error) {
      console.error('Failed to download report:', error);
      console.error('Error response:', error.response?.data);
      alert('Failed to download report: ' + (error.response?.data?.message || error.message));
    } finally {
      setDownloading(false);
    }
  };

  const formatCurrency = (amount) => {
    return '₹' + parseFloat(amount || 0).toLocaleString('en-IN');
  };

  const formatDate = (dateStr) => {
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
        <p className="loading-text">Loading financial data...</p>
      </div>
    );
  }

  const totalCollected = payments.reduce((sum, p) => sum + parseFloat(p.amount_paid || 0), 0);
  const totalFees = fees.reduce((sum, f) => sum + parseFloat(f.total_fee || 0), 0);
  const totalDue = fees.reduce((sum, f) => sum + parseFloat(f.due_amount || 0), 0);

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1>Finance Dashboard</h1>
          <p>Financial overview and payment tracking</p>
        </div>
        <button className="btn btn-primary" onClick={handleDownloadReport} disabled={downloading}>
          <HiOutlineArrowDownTray />
          {downloading ? 'Downloading...' : 'Download Report'}
        </button>
      </div>

      <div className="stats-grid">
        <StatsCard
          icon={<HiOutlineCreditCard />}
          label="Total Payments"
          value={payments.length}
          variant="primary"
        />
        <StatsCard
          icon={<HiOutlineCurrencyRupee />}
          label="Total Collected"
          value={formatCurrency(totalCollected)}
          variant="emerald"
        />
        <StatsCard
          icon={<HiOutlineBanknotes />}
          label="Total Fees"
          value={formatCurrency(totalFees)}
          variant="violet"
        />
        <StatsCard
          icon={<HiOutlineExclamationTriangle />}
          label="Total Outstanding"
          value={formatCurrency(totalDue)}
          variant="amber"
        />
      </div>

      {/* Recent Payments */}
      <div className="data-table-container">
        <div className="data-table-header">
          <h2>Recent Payments</h2>
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>Student</th>
              <th>Email</th>
              <th>Amount</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {payments.length === 0 ? (
              <tr>
                <td colSpan="4" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px' }}>
                  No payments recorded yet.
                </td>
              </tr>
            ) : (
              payments.slice(0, 10).map((p) => (
                <tr key={p.id}>
                  <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                    {p.student?.user?.name || 'N/A'}
                  </td>
                  <td>{p.student?.user?.email || 'N/A'}</td>
                  <td style={{ fontWeight: 600, color: 'var(--accent-emerald)' }}>
                    {formatCurrency(p.amount_paid)}
                  </td>
                  <td>{formatDate(p.payment_date)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default FinanceDashboard;
