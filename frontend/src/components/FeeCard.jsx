const FeeCard = ({ fee, scholarship }) => {
  const tuition = parseFloat(fee?.tuition_fee || 0);
  const hostel = parseFloat(fee?.hostel_fee || 0);
  const total = parseFloat(fee?.total_fee || 0);
  const paid = parseFloat(fee?.paid_amount || 0);
  const scholarshipAmt = scholarship ? parseFloat(scholarship.scholarship_amount) || 0 : 0;
  const scholarshipYear = scholarship ? (scholarship.year || 1) : null;
  const workingDays = fee?.working_days || 0;
  const ratePerDay = workingDays > 0 ? (hostel / workingDays) : 0;
  // Apply scholarship only to the year it belongs to
  const appliedScholarship = (fee?.year === scholarshipYear) ? scholarshipAmt : 0;
  const due = Math.max(0, total - paid - appliedScholarship);

  const formatCurrency = (amount) => {
    return '₹' + amount.toLocaleString('en-IN', { minimumFractionDigits: 0 });
  };

  const paidPercent = total > 0 ? Math.min(((paid + appliedScholarship) / total) * 100, 100) : 0;

  return (
    <div className="glass-card">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
        <h3 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)' }}>Fee Breakdown - Year {fee?.year || 1}</h3>
        <span className={due > 0 ? 'badge badge-warning' : 'badge badge-success'}>
          {due > 0 ? 'Due Pending' : 'Fully Paid'}
        </span>
      </div>

      <div style={{ marginBottom: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Payment Progress</span>
          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--primary)' }}>{paidPercent.toFixed(1)}%</span>
        </div>
        <div className="progress-bar">
          <div className="progress-bar-fill" style={{ width: `${paidPercent}%` }}></div>
        </div>
      </div>

      <div className="fee-breakdown">
        <div className="fee-item">
          <span className="fee-label">Tuition Fee</span>
          <span className="fee-value">{formatCurrency(tuition)}</span>
        </div>
        <div className="fee-item">
          <span className="fee-label">Working Days</span>
          <span className="fee-value">{workingDays}</span>
        </div>
        <div className="fee-item">
          <span className="fee-label">Hostel Fee</span>
          <span className="fee-value">{formatCurrency(hostel)}</span>
        </div>
        <div className="fee-item">
          <span className="fee-label">Total Fee</span>
          <span className="fee-value">{formatCurrency(total)}</span>
        </div>
        <div className="fee-item">
          <span className="fee-label">Amount Paid</span>
          <span className="fee-value" style={{ color: '#059669' }}>{formatCurrency(paid)}</span>
        </div>
        <div className="fee-item">
          <span className="fee-label">Scholarship</span>
          <span className="fee-value" style={{ color: '#0891b2' }}>{formatCurrency(appliedScholarship)}</span>
        </div>
        <div className="fee-item">
          <span className="fee-label">Due Amount</span>
          <span className="fee-value" style={{ color: due > 0 ? '#d97706' : '#059669' }}>{formatCurrency(due)}</span>
        </div>
      </div>
    </div>
  );
};

export default FeeCard;