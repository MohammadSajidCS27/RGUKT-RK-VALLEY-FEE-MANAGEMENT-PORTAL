const StatsCard = ({ icon, label, value, variant = 'primary', prefix = '' }) => {
  return (
    <div className={`stat-card ${variant}`}>
      <div className="stat-icon">{icon}</div>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{prefix}{value}</div>
    </div>
  );
};

export default StatsCard;
