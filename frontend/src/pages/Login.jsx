import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const user = await login(email, password);
      const dashboardMap = {
        student: '/student',
        admin: '/admin',
        scholarship_officer: '/scholarship',
        finance_officer: '/finance',
      };
      navigate(dashboardMap[user.role] || '/');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500&display=swap');
        
        body {
          font-family: 'Poppins', sans-serif;
          background: #ececec;
          margin: 0;
          padding: 0;
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .login-container {
          width: 100%;
          max-width: 930px;
          padding: 20px;
        }
        
        .box-area {
          background: white;
          border-radius: 30px;
          padding: 20px 20px 10px 20px;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
          display: flex;
          flex-wrap: wrap;
        }
        
.left-box {
          flex: 1;
          min-width: 280px;
          display: flex;
          justify-content: center;
          align-items: center;
          flex-direction: column;
          padding: 40px;
        }
        
        .featured-image img {
          width: 160px;
          height: auto;
        }
        
        .right-box {
          flex: 1;
          min-width: 300px;
          padding: 40px 30px 40px 30px;
        }
        
        .featured-image img {
          width: 120px;
          height: auto;
        }
        
        .header-text {
          margin-bottom: 20px;
        }
        
        .header-text p {
          color: #1e3a8a;
          font-size: 24px;
          font-weight: 700;
          margin: 0;
        }
        
        .header-text .fw-bold {
          text-align: center;
          font-size: 18px;
          color: #004466;
        }
        
        .form-control:focus {
          border-color: #ced4da;
          box-shadow: none;
        }
        
        .input-group-text {
          background: #f8f9fa;
          border: 1px solid #ced4da;
          border-right: none;
          padding: 10px 15px;
          display: flex;
          align-items: center;
          border-radius: '10px 0 0 10px';
        }
        
        .input-group-text i {
          color: #6c757d;
        }
        
        .form-control {
          border-left: none;
          padding: 10px 15px;
          font-size: 16px;
        }
        
        .input-group .form-control:focus {
          border-color: #ced4da;
          box-shadow: none;
        }
        
        .btn-primary {
          background: #0d6efd;
          border: none;
          padding: 12px;
          font-size: 16px;
          font-weight: 500;
        }
        
        .btn-primary:hover {
          background: #0b5ed7;
        }
        
        .btn-light {
          background: #f8f9fa;
          border: 1px solid #ced4da;
          padding: 12px;
          font-size: 16px;
          position: relative;
          z-index: 1;
          overflow: hidden;
        }
        
        .btn-light::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          width: 0;
          height: 100%;
          background-color: #4285F4;
          border-radius: 0.5rem;
          transition: width 0.4s ease;
          z-index: -1;
        }
        
        .btn-light:hover::before {
          width: 100%;
        }
        
        .btn-light img {
          width: 20px;
          margin-right: 8px;
        }
        
        .btn-light small {
          color: #6c757d;
          transition: color 0.4s ease;
        }
        
        .btn-light:hover small {
          color: white;
        }
        
        .login-error {
          background: #fee2e2;
          border: 1px solid #fecaca;
          color: #b91c1c;
          padding: 10px 15px;
          border-radius: 5px;
          font-size: 14px;
          margin-bottom: 15px;
        }
        
        .contact-info {
          width: 100%;
          text-align: center;
          padding: 15px 0 5px 0;
          font-size: 12px;
          color: #6c757d;
        }
        
        .contact-info a {
          color: #0d6efd;
          text-decoration: none;
        }
        
        .contact-info a:hover {
          text-decoration: underline;
        }
        
        @media only screen and (max-width: 768px) {
          .box-area {
            margin: 0 10px;
          }
          .right-box {
            padding: 20px;
          }
        }
      `}</style>

      <div className="container d-flex justify-content-center align-items-center min-vh-100">
        <div className="row border rounded-5 p-3 bg-white shadow box-area">
          
          {/* Left Box - Logo */}
          <div className="col-md-6 rounded-4 d-flex justify-content-center align-items-center flex-column left-box">
            <div className="featured-image mb-3">
              <img src="https://cmsrkv.rgukt.in/assets/img/rguktlogo.png" alt="RGUKT Logo" className="img-fluid" style={{ width: '100px' }} />
            </div>
          </div>
          
          {/* Right Box - Login Form */}
          <div className="col-md-6 right-box">
            <div className="row align-items-center">
              <div className="header-text mb-4">
                <p className="fw-bolder text-nowrap">Fee Management System</p>
                <p className="text-center fw-bold">RGUKT-RK Valley</p>
              </div>
              
              {error && <div className="login-error">{error}</div>}
              
              <form onSubmit={handleSubmit}>
                <div className="input-group mb-3">
                  <span className="input-group-text">
                    <i className="fas fa-user"></i>
                  </span>
                  <input
                    type="text"
                    className="form-control form-control-lg bg-light fs-6"
                    placeholder="Username"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    style={{ borderRadius: '0 10px 10px 0' }}
                  />
                </div>
                <div className="input-group mb-3">
                  <span className="input-group-text">
                    <i className="fas fa-key"></i>
                  </span>
                  <input
                    type="password"
                    className="form-control form-control-lg bg-light fs-6"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    style={{ borderRadius: '0 10px 10px 0' }}
                  />
                </div>
                
                <div className="input-group mb-3">
                  <button type="submit" className="btn btn-lg btn-primary w-100 fs-6" disabled={loading} style={{ borderRadius: '10px' }}>
                    {loading ? 'Logging in...' : 'Login'}
                  </button>
                </div>
              </form>
            </div>
          </div>
          
          {/* Footer */}
          <div className="row">
            <p style={{ fontSize: '12px', textAlign: 'center', margin: '10px 0 0 0' }}>
              For any queries contact <a href="mailto:websupport@rguktrkv.ac.in">websupport@rguktrkv.ac.in</a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;