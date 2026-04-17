import { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { HiOutlineBars3 } from 'react-icons/hi2';

const Navbar = ({ onMenuClick }) => {
  const { user } = useAuth();
  const location = useLocation();
  const [currentDate, setCurrentDate] = useState('');

  useEffect(() => {
    const updateDate = () => {
      const now = new Date();
      setCurrentDate(now.toLocaleDateString('en-IN', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }));
    };
    updateDate();
  }, []);

  const getPageTitle = () => {
    const path = location.pathname;
    const titles = {
      '/student': 'Student Dashboard',
      '/student/queries': 'My Queries',
      '/profile': 'My Profile',
      '/admin': 'Admin Dashboard',
      '/admin/students': 'Manage Students',
      '/admin/fee-settings': 'Fee Management',
      '/admin/queries': 'Manage Queries',
      '/scholarship': 'Scholarship Dashboard',
      '/scholarship/manage': 'Manage Scholarships',
      '/finance': 'Finance Dashboard',
      '/finance/payments': 'Manage Payments',
    };
    return titles[path] || 'Dashboard';
  };

  return (
    <header className="navbar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div className="navbar-left">
        <button 
          className="menu-btn" 
          onClick={onMenuClick}
          style={{ 
            background: 'transparent', 
            border: 'none', 
            color: 'white', 
            fontSize: '20px', 
            cursor: 'pointer',
            padding: '5px 10px',
            display: 'flex',
            alignItems: 'center'
          }}
        >
          <HiOutlineBars3 />
        </button>
        <span className="navbar-title" style={{ marginLeft: '10px' }}>{getPageTitle()}</span>
      </div>
      <div className="navbar-right" style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
        <span className="navbar-date">{currentDate}</span>
        <span style={{ color: 'white', fontSize: '12px', opacity: 0.8 }}>{user?.name}</span>
      </div>
    </header>
  );
};

export default Navbar;