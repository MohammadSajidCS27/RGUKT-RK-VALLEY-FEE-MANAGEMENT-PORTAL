import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  HiOutlineHome,
  HiOutlineUserGroup,
  HiOutlineCurrencyRupee,
  HiOutlineAcademicCap,
  HiOutlineChatBubbleLeftRight,
  HiOutlineCreditCard,
  HiOutlineArrowRightOnRectangle,
  HiOutlineChartBarSquare,
  HiOutlineUser,
  HiOutlineBanknotes,
  HiOutlineBell,
} from 'react-icons/hi2';

const Sidebar = ({ isOpen }) => {
  const { user, logout } = useAuth();

  const getUserPhoto = () => {
    if (user?.role === 'admin') return '/Admin_Photo.png';
    if (user?.role === 'finance_officer') return '/Finance_Photo.png';
    if (user?.role === 'scholarship_officer') return '/Scholarship_Photo.png';
    return null;
  };

  const getInitials = (name) => {
    return name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'U';
  };

  const formatRole = (role) => {
    if (role === 'admin') return 'Administrator';
    if (role === 'scholarship_officer') return 'Scholarship Officer';
    if (role === 'finance_officer') return 'Finance Officer';
    return role?.charAt(0).toUpperCase() + role?.slice(1) || '';
  };

  const userPhoto = getUserPhoto();

  const navItems = {
    student: [
      { section: 'Dashboard', items: [
        { to: '/student', label: 'My Dashboard', icon: <HiOutlineHome /> },
      ]},
      { section: 'Academics', items: [
        { to: '/student/queries', label: 'My Queries', icon: <HiOutlineChatBubbleLeftRight /> },
      ]},
    ],
     admin: [
       { section: 'Dashboard', items: [
         { to: '/admin', label: 'Admin Dashboard', icon: <HiOutlineChartBarSquare />, exact: true },
       ]},
       { section: 'Management', items: [
         { to: '/admin/students', label: 'Manage Students', icon: <HiOutlineUserGroup /> },
         { to: '/admin/fee-settings', label: 'Fee Management', icon: <HiOutlineBanknotes /> },
         { to: '/admin/queries', label: 'Manage Queries', icon: <HiOutlineChatBubbleLeftRight /> },
         { to: '/admin/notifications', label: 'Notifications', icon: <HiOutlineBell /> },
       ]},
     ],
     scholarship_officer: [
       { section: 'Dashboard', items: [
         { to: '/scholarship', label: 'Scholarship Dashboard', icon: <HiOutlineHome />, exact: true },
       ]},
       { section: 'Management', items: [
         { to: '/scholarship/manage', label: 'Manage Scholarships', icon: <HiOutlineAcademicCap /> },
         { to: '/scholarship/notifications', label: 'Notifications', icon: <HiOutlineBell /> },
       ]},
     ],
     finance_officer: [
       { section: 'Dashboard', items: [
         { to: '/finance', label: 'Finance Dashboard', icon: <HiOutlineHome />, exact: true },
       ]},
       { section: 'Management', items: [
         { to: '/finance/payments', label: 'Manage Payments', icon: <HiOutlineCreditCard /> },
         { to: '/finance/notifications', label: 'Notifications', icon: <HiOutlineBell /> },
       ]},
     ],
  };

  navItems[user?.role] = navItems[user?.role] || [];
  navItems[user?.role].push({
    section: 'Account',
    items: [
      { to: '/profile', label: 'My Profile', icon: <HiOutlineUser /> },
    ]
  });

  const currentNavItems = navItems[user?.role] || [];

  const getDefaultPaths = () => {
    const rolePaths = {
      student: ['/student'],
      admin: ['/admin'],
      scholarship_officer: ['/scholarship'],
      finance_officer: ['/finance'],
    };
    return rolePaths[user?.role] || [];
  };

  const defaultPaths = getDefaultPaths();

  return (
    <div className={`sidebar ${isOpen ? 'open' : ''}`} style={{ transition: 'transform 0.3s ease' }}>
      {/* Navigation */}
      <nav style={{ flex: 1, overflow: 'auto', padding: '10px' }}>
        {currentNavItems.map((section, i) => (
          <div key={i} style={{ marginBottom: '15px' }}>
            <div style={{ 
              fontSize: '10px', 
              fontWeight: 600, 
              color: 'rgba(255,255,255,0.5)', 
              textTransform: 'uppercase', 
              letterSpacing: '0.05em',
              padding: '8px 10px'
            }}>
              {section.section}
            </div>
            {section.items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={defaultPaths.includes(item.to)}
                style={({ isActive }) => ({
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '10px 12px',
                  color: isActive ? 'white' : 'rgba(255,255,255,0.8)',
                  background: isActive ? 'rgba(255,255,255,0.15)' : 'transparent',
                  borderRadius: '5px',
                  fontSize: '13px',
                  textDecoration: 'none',
                  marginBottom: '3px'
                })}
              >
                <span style={{ fontSize: '16px' }}>{item.icon}</span>
                <span>{item.label}</span>
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div style={{ padding: '15px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
          {userPhoto ? (
            <img 
              src={userPhoto} 
              alt="User"
              style={{ 
                width: '35px', 
                height: '35px', 
                borderRadius: '50%',
                objectFit: 'cover'
              }}
            />
          ) : (
            <div style={{ 
              width: '35px', 
              height: '35px', 
              borderRadius: '50%', 
              background: 'rgba(255,255,255,0.2)', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              color: 'white',
              fontWeight: 600,
              fontSize: '12px'
            }}>
              {getInitials(user?.name)}
            </div>
          )}
          <div>
            <div style={{ color: 'white', fontSize: '12px', fontWeight: 500 }}>{user?.name}</div>
            <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: '10px' }}>{formatRole(user?.role)}</div>
          </div>
        </div>
        <button 
          onClick={logout}
          style={{ 
            width: '100%', 
            padding: '8px', 
            background: 'rgba(255,255,255,0.1)', 
            color: 'white', 
            border: 'none', 
            borderRadius: '5px', 
            fontSize: '12px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '5px'
          }}
        >
          <span>⇪</span> Sign Out
        </button>
      </div>
    </div>
  );
};

export default Sidebar;