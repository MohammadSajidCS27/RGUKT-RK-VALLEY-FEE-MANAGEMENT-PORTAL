import { useNavigate } from 'react-router-dom';
import { HiOutlineHome } from 'react-icons/hi2';

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="not-found-page">
      <div className="glass-card not-found-card">
        <div className="not-found-icon">404</div>
        <h1>Lost in Space?</h1>
        <p>The page you are looking for doesn't exist or has been moved.</p>
        <button onClick={() => navigate('/')} className="btn btn-primary">
          <HiOutlineHome />
          Back to Home
        </button>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .not-found-page {
          height: calc(100vh - 160px);
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .not-found-card {
          text-align: center;
          max-width: 400px;
          padding: 60px 40px;
        }
        .not-found-icon {
          font-size: 6rem;
          font-weight: 800;
          background: var(--gradient-primary);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          line-height: 1;
          margin-bottom: 24px;
        }
        .not-found-card h1 {
          margin-bottom: 12px;
          font-size: 1.75rem;
          color: var(--text-primary);
        }
        .not-found-card p {
          color: var(--text-muted);
          margin-bottom: 32px;
        }
        .not-found-card .btn {
          margin: 0 auto;
        }
      `}} />
    </div>
  );
};

export default NotFound;
