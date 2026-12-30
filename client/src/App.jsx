import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';

import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import ProtectedRoute from './components/ProtectedRoute';

import PublicLayout from './layouts/PublicLayout';
import CustomerLayout from './layouts/CustomerLayout';
import AdminLayout from './layouts/AdminLayout';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ExploreItemsPage from './pages/ExploreItemsPage';
import ItemDetailsPage from './pages/ItemDetailsPage';

import CustomerDashboard from './pages/CustomerDashboard';
import ReportLostPage from './pages/ReportLostPage';
import ReportFoundPage from './pages/ReportFoundPage';
import PotentialMatchesPage from './pages/PotentialMatchesPage';
import MyReportsPage from './pages/MyReportsPage';
import ClaimsRecoveryPage from './pages/ClaimsRecoveryPage';
import MessagesPage from './pages/MessagesPage';
import NotificationsPage from './pages/NotificationsPage';
import ProfilePage from './pages/ProfilePage';

import AdminOverviewPage from './pages/admin/AdminOverviewPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminItemsPage from './pages/admin/AdminItemsPage';
import AdminClaimsPage from './pages/admin/AdminClaimsPage';
import AdminRecoveriesPage from './pages/admin/AdminRecoveriesPage';

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <AuthProvider>
          <NotificationProvider>
            <BrowserRouter>
              <Routes>
                {/* Public Layout */}
                <Route element={<PublicLayout />}>
                  <Route path="/" element={<LandingPage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="/explore" element={<ExploreItemsPage />} />
                  <Route path="/items/:id" element={<ItemDetailsPage />} />
                </Route>

                {/* Customer Layout */}
                <Route
                  element={
                    <ProtectedRoute>
                      <CustomerLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route path="/dashboard" element={<CustomerDashboard />} />
                  <Route path="/report-lost" element={<ReportLostPage />} />
                  <Route path="/report-found" element={<ReportFoundPage />} />
                  <Route path="/matches" element={<PotentialMatchesPage />} />
                  <Route path="/my-reports" element={<MyReportsPage />} />
                  <Route path="/claims" element={<ClaimsRecoveryPage />} />
                  <Route path="/messages" element={<MessagesPage />} />
                  <Route path="/notifications" element={<NotificationsPage />} />
                  <Route path="/profile" element={<ProfilePage />} />
                </Route>

                {/* Admin Layout */}
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute requireAdmin>
                      <AdminLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<AdminOverviewPage />} />
                  <Route path="users" element={<AdminUsersPage />} />
                  <Route path="items" element={<AdminItemsPage />} />
                  <Route path="claims" element={<AdminClaimsPage />} />
                  <Route path="recoveries" element={<AdminRecoveriesPage />} />
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </BrowserRouter>
          </NotificationProvider>
        </AuthProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}

export default App;
