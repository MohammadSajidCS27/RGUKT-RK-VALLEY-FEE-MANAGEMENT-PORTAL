import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import { 
  HiOutlineUser, 
  HiOutlineEnvelope, 
  HiOutlineShieldCheck, 
  HiOutlineArrowRightOnRectangle,
  HiOutlineAcademicCap,
  HiOutlineCalendar,
  HiOutlineIdentification,
} from 'react-icons/hi2';

const Profile = () => {
  const { user, logout } = useAuth();
  const [studentData, setStudentData] = useState(null);
  const [loading, setLoading] = useState(true);

  const getUserPhoto = () => {
    if (user?.role === 'admin') return '/Admin_Photo.png';
    if (user?.role === 'finance_officer') return '/Finance_Photo.png';
    if (user?.role === 'scholarship_officer') return '/Scholarship_Photo.png';
    return null;
  };

  const userPhoto = getUserPhoto();

  useEffect(() => {
    if (user?.role === 'student') {
      fetchStudentData();
    } else {
      setLoading(false);
    }
  }, [user]);

  const fetchStudentData = async () => {
    try {
      const res = await API.get('/auth/me');
      setStudentData(res.data.user.student);
    } catch (error) {
      console.error('Failed to fetch student data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  const formatRole = (role) => {
    if (role === 'student') return 'Student';
    if (role === 'admin') return 'Admin';
    if (role === 'scholarship_officer') return 'Scholarship Officer';
    if (role === 'finance_officer') return 'Finance Officer';
    return role;
  };

  return (
    <div className="profile-page">
      <div className="page-header">
        <h1>My Profile</h1>
        <p>Manage your account settings and preferences</p>
      </div>

      <div className="glass-card profile-card">
        <div className="profile-header">
          <div className="profile-avatar">
            {userPhoto ? (
              <img src={userPhoto} alt="User" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
            ) : (
              user.name.charAt(0).toUpperCase()
            )}
          </div>
          <div className="profile-title">
            <h2>{user.name}</h2>
            <span className="badge badge-primary">{formatRole(user.role)}</span>
          </div>
        </div>

        <div className="profile-details">
          <div className="detail-item">
            <div className="detail-icon"><HiOutlineUser /></div>
            <div className="detail-content">
              <label>Full Name</label>
              <p>{user.name}</p>
            </div>
          </div>

          <div className="detail-item">
            <div className="detail-icon"><HiOutlineEnvelope /></div>
            <div className="detail-content">
              <label>Email Address</label>
              <p>{user.email}</p>
            </div>
          </div>

          {user.role === 'student' && studentData && (
            <>
              <div className="detail-item">
                <div className="detail-icon"><HiOutlineIdentification /></div>
                <div className="detail-content">
                  <label>Student ID</label>
                  <p>{studentData.student_id || 'Not Assigned'}</p>
                </div>
              </div>

              <div className="detail-item">
                <div className="detail-icon"><HiOutlineAcademicCap /></div>
                <div className="detail-content">
                  <label>Branch</label>
                  <p>{studentData.branch || 'N/A'}</p>
                </div>
              </div>

              <div className="detail-item">
                <div className="detail-icon"><HiOutlineCalendar /></div>
                <div className="detail-content">
                  <label>Current Year</label>
                  <p>{studentData.year ? `Year ${studentData.year}` : 'N/A'}</p>
                </div>
              </div>
            </>
          )}

          <div className="detail-item">
            <div className="detail-icon"><HiOutlineShieldCheck /></div>
            <div className="detail-content">
              <label>Account Status</label>
              <p>Active</p>
            </div>
          </div>
        </div>

        <div className="profile-actions">
          <button onClick={logout} className="btn btn-danger">
            <HiOutlineArrowRightOnRectangle />
            Sign Out
          </button>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .profile-card {
          max-width: 600px;
          margin-top: 24px;
        }
        .profile-header {
          display: flex;
          align-items: center;
          gap: 20px;
          margin-bottom: 32px;
          padding-bottom: 24px;
          border-bottom: 1px solid var(--glass-border);
        }
        .profile-avatar {
          width: 80px;
          height: 80px;
          background: var(--gradient-primary);
          border-radius: var(--radius-full);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 2rem;
          font-weight: 700;
          color: white;
          box-shadow: var(--shadow-lg);
        }
        .profile-title h2 {
          margin: 0;
          font-size: 1.5rem;
          color: var(--text-primary);
        }
        .profile-details {
          display: grid;
          gap: 24px;
          margin-bottom: 32px;
        }
        .detail-item {
          display: flex;
          gap: 16px;
        }
        .detail-icon {
          width: 40px;
          height: 40px;
          background: var(--bg-elevated);
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.25rem;
          color: var(--primary);
        }
        .detail-content label {
          display: block;
          font-size: 0.75rem;
          text-transform: uppercase;
          color: var(--text-muted);
          margin-bottom: 4px;
          letter-spacing: 0.05em;
        }
        .detail-content p {
          margin: 0;
          font-weight: 500;
          color: var(--text-secondary);
        }
        .profile-actions {
          display: flex;
          justify-content: flex-end;
          padding-top: 24px;
          border-top: 1px solid var(--glass-border);
        }
      `}} />
    </div>
  );
};

export default Profile;