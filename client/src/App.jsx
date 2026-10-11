import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { NotificationProvider } from './context/NotificationContext.jsx';

import Navbar from './components/common/Navbar.jsx';
import Footer from './components/common/Footer.jsx';

// Pages
import LandingPage from './pages/LandingPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';

// Student Pages
import StudentDashboard from './pages/student/StudentDashboard.jsx';
import StudentProfilePage from './pages/student/StudentProfilePage.jsx';
import InternshipListPage from './pages/student/InternshipListPage.jsx';
import InternshipDetailPage from './pages/student/InternshipDetailPage.jsx';
import RecommendationsPage from './pages/student/RecommendationsPage.jsx';
import MyApplicationsPage from './pages/student/MyApplicationsPage.jsx';
import SavedInternshipsPage from './pages/student/SavedInternshipsPage.jsx';

// Company Pages
import CompanyDashboard from './pages/company/CompanyDashboard.jsx';
import CompanyProfilePage from './pages/company/CompanyProfilePage.jsx';
import PostInternshipPage from './pages/company/PostInternshipPage.jsx';
import ApplicantsViewPage from './pages/company/ApplicantsViewPage.jsx';

// Admin Pages
import AdminDashboardPage from './pages/admin/AdminDashboardPage.jsx';

// Role Guard Component
const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export const App = () => {
  return (
    <NotificationProvider>
      <AuthProvider>
        <BrowserRouter>
          <div className="flex flex-col min-h-screen bg-[#0B0F19] text-slate-100 font-sans">
            <Navbar />
            <main className="flex-1">
              <Routes>
                {/* Public Accessible Routes */}
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/internships" element={<InternshipListPage />} />
                <Route path="/internships/:id" element={<InternshipDetailPage />} />

                {/* Student Protected Routes */}
                <Route
                  path="/student/dashboard"
                  element={
                    <ProtectedRoute allowedRoles={['student']}>
                      <StudentDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/student/profile"
                  element={
                    <ProtectedRoute allowedRoles={['student']}>
                      <StudentProfilePage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/student/recommendations"
                  element={
                    <ProtectedRoute allowedRoles={['student']}>
                      <RecommendationsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/student/applications"
                  element={
                    <ProtectedRoute allowedRoles={['student']}>
                      <MyApplicationsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/student/saved"
                  element={
                    <ProtectedRoute allowedRoles={['student']}>
                      <SavedInternshipsPage />
                    </ProtectedRoute>
                  }
                />

                {/* Company Protected Routes */}
                <Route
                  path="/company/dashboard"
                  element={
                    <ProtectedRoute allowedRoles={['company']}>
                      <CompanyDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/company/profile"
                  element={
                    <ProtectedRoute allowedRoles={['company']}>
                      <CompanyProfilePage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/company/post-internship"
                  element={
                    <ProtectedRoute allowedRoles={['company']}>
                      <PostInternshipPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/company/internships/:internshipId/applicants"
                  element={
                    <ProtectedRoute allowedRoles={['company', 'admin']}>
                      <ApplicantsViewPage />
                    </ProtectedRoute>
                  }
                />

                {/* Admin Protected Routes */}
                <Route
                  path="/admin/dashboard"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminDashboardPage />
                    </ProtectedRoute>
                  }
                />

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </BrowserRouter>
      </AuthProvider>
    </NotificationProvider>
  );
};

export default App;
