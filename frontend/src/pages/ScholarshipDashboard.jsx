import { useState, useEffect } from 'react';
import API from '../api/axios';
import StatsCard from '../components/StatsCard';
import {
  HiOutlineAcademicCap,
  HiOutlineUserGroup,
  HiOutlineCurrencyRupee,
} from 'react-icons/hi2';

const ScholarshipDashboard = () => {
  const [scholarships, setScholarships] = useState([]);
  const [loading, setLoading] = useState(true);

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

  const formatCurrency = (amount) => {
    return '₹' + parseFloat(amount || 0).toLocaleString('en-IN');
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p className="loading-text">Loading scholarship data...</p>
      </div>
    );
  }

  const totalScholarships = scholarships.reduce((sum, s) => sum + parseFloat(s.scholarship_amount || 0), 0);
  const activeScholarships = scholarships.filter(s => parseFloat(s.scholarship_amount) > 0).length;

  return (
    <div>
      <div className="page-header">
        <h1>Scholarship Dashboard</h1>
        <p>Overview of scholarships across all students</p>
      </div>

      <div className="stats-grid">
        <StatsCard
          icon={<HiOutlineUserGroup />}
          label="Total Students"
          value={scholarships.length}
          variant="primary"
        />
        <StatsCard
          icon={<HiOutlineAcademicCap />}
          label="Active Scholarships"
          value={activeScholarships}
          variant="emerald"
        />
        <StatsCard
          icon={<HiOutlineCurrencyRupee />}
          label="Total Granted"
          value={formatCurrency(totalScholarships)}
          variant="cyan"
        />
      </div>

      {/* Recent Scholarships Table */}
      <div className="data-table-container">
        <div className="data-table-header">
          <h2>Scholarship Records</h2>
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>Student</th>
              <th>Email</th>
              <th>Year</th>
              <th>Scholarship Amount</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {scholarships.map((s) => (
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
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ScholarshipDashboard;
