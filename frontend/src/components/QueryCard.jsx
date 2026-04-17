const QueryCard = ({ query, showStudent = false }) => {
  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="query-card">
      <div className="query-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {showStudent && query.student?.user && (
            <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>
              {query.student.user.name}
            </span>
          )}
          <span className={`badge ${query.status === 'resolved' ? 'badge-success' : 'badge-warning'}`}>
            {query.status === 'resolved' ? 'Resolved' : 'Pending'}
          </span>
        </div>
        <span className="query-date">{formatDate(query.createdAt)}</span>
      </div>
      <p className="query-message">{query.message}</p>
      {query.response && (
        <div className="query-response">
          <div className="response-label">Admin Response</div>
          <p>{query.response}</p>
        </div>
      )}
    </div>
  );
};

export default QueryCard;
