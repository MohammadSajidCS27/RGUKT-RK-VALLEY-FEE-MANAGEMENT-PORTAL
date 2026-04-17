import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import StudentDashboard from './pages/StudentDashboard';
import AdminDashboard from './pages/AdminDashboard';
import ScholarshipDashboard from './pages/ScholarshipDashboard';
import FinanceDashboard from './pages/FinanceDashboard';
import ManageStudents from './pages/ManageStudents';
import ManageQueries from './pages/ManageQueries';
import ManageScholarships from './pages/ManageScholarships';
import ManagePayments from './pages/ManagePayments';
import ManageFeeSettings from './pages/ManageFeeSettings';
import ManageNotifications from './pages/ManageNotifications';
import Notifications from './pages/Notifications';
import Profile from './pages/Profile';
import NotFound from './pages/NotFound';
import './App.css';

const AppLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) return <div className="public-layout">{children}</div>;

  return (
    <div className="app-layout">
      {/* RGUKT Header - Exact match from Home page */}
      <div className="container-fluid">
        <div className="title">
          <div className="row" style={{ padding: '0px', margin: '0px' }}>
            <div className="col-12" style={{ padding: '12px 20px', display: 'flex', alignItems: 'center' }}>
              <img
                src="https://cmsrkv.rgukt.in/assets/img/rguktlogo.png"
                alt="logo"
                align="left"
                className="title-logo"
                width="60"
                style={{ marginTop: '-5px' }}
              />
              <div style={{ flex: 1 }}>
                <div className="header1">
                  Rajiv Gandhi University of Knowledge Technologies-Andhra Pradesh
                </div>
                <div className="header2" style={{ fontSize: '15px', fontWeight: 'bold' }}>
                  <strong>RK Valley Campus</strong>
                </div>
                <div className="header2">
                  (Established by the Govt. of Andhra Pradesh and recognized as per Section 2(f), 12(B) of UGC Act, 1956)
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="layout-body">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <div className="layout-main">
          <Navbar onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
          <main className="main-content">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
};

const RootRedirect = () => {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  const dashboardMap = {
    student: '/student',
    admin: '/admin',
    scholarship_officer: '/scholarship',
    finance_officer: '/finance',
  };

  return <Navigate to={dashboardMap[user.role] || '/login'} replace />;
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppLayout>
          <Routes>
            {/* Public */}
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<Home />} />

            {/* Student Routes */}
            <Route path="/student" element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentDashboard />
              </ProtectedRoute>
            } />
            <Route path="/student/queries" element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentDashboard />
              </ProtectedRoute>
            } />
            <Route path="/student/notifications" element={
              <ProtectedRoute allowedRoles={['student']}>
                <Notifications />
              </ProtectedRoute>
            } />

            {/* Admin Routes */}
            <Route path="/admin" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            } />
            <Route path="/admin/students" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <ManageStudents />
              </ProtectedRoute>
            } />
            <Route path="/admin/queries" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <ManageQueries />
              </ProtectedRoute>
            } />
            <Route path="/admin/fee-settings" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <ManageFeeSettings />
              </ProtectedRoute>
            } />
            <Route path="/admin/notifications" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <ManageNotifications />
              </ProtectedRoute>
            } />

            {/* Scholarship Officer Routes */}
            <Route path="/scholarship" element={
              <ProtectedRoute allowedRoles={['scholarship_officer']}>
                <ScholarshipDashboard />
              </ProtectedRoute>
            } />
            <Route path="/scholarship/manage" element={
              <ProtectedRoute allowedRoles={['scholarship_officer']}>
                <ManageScholarships />
              </ProtectedRoute>
            } />
            <Route path="/scholarship/notifications" element={
              <ProtectedRoute allowedRoles={['scholarship_officer']}>
                <ManageNotifications />
              </ProtectedRoute>
            } />

            {/* Finance Officer Routes */}
            <Route path="/finance" element={
              <ProtectedRoute allowedRoles={['finance_officer']}>
                <FinanceDashboard />
              </ProtectedRoute>
            } />
            <Route path="/finance/payments" element={
              <ProtectedRoute allowedRoles={['finance_officer']}>
                <ManagePayments />
              </ProtectedRoute>
            } />
            <Route path="/finance/notifications" element={
              <ProtectedRoute allowedRoles={['finance_officer']}>
                <ManageNotifications />
              </ProtectedRoute>
            } />

            {/* Common Routes */}
            <Route path="/profile" element={
              <ProtectedRoute allowedRoles={['admin', 'student', 'scholarship_officer', 'finance_officer']}>
                <Profile />
              </ProtectedRoute>
            } />

            {/* Catch all */}
            <Route path="/404" element={<NotFound />} />
            <Route path="*" element={<Navigate to="/404" replace />} />
          </Routes>
        </AppLayout>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
