import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig } from 'framer-motion';

import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { ToastProvider } from './context/ToastContext';
import ProtectedRoute from './components/ProtectedRoute';
import CursorEffects from './components/CursorEffects';
import PageTransition from './components/PageTransition';

import PublicLayout from './layouts/PublicLayout';
import CustomerLayout from './layouts/CustomerLayout';
import AdminLayout from './layouts/AdminLayout';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import CustomerDashboard from './pages/CustomerDashboard';
import ReportLostPage from './pages/ReportLostPage';
import ReportFoundPage from './pages/ReportFoundPage';
import PotentialMatchesPage from './pages/PotentialMatchesPage';
import MyReportsPage from './pages/MyReportsPage';
import ClaimsRecoveryPage from './pages/ClaimsRecoveryPage';
import MessagesPage from './pages/MessagesPage';
import NotificationsPage from './pages/NotificationsPage';
import ProfilePage from './pages/ProfilePage';

// Lazy-loaded heavy routes (Leaflet map & Recharts admin analytics)
const ExploreItemsPage = lazy(() => import('./pages/ExploreItemsPage'));
const ItemDetailsPage = lazy(() => import('./pages/ItemDetailsPage'));
const AdminOverviewPage = lazy(() => import('./pages/admin/AdminOverviewPage'));
const AdminUsersPage = lazy(() => import('./pages/admin/AdminUsersPage'));
const AdminItemsPage = lazy(() => import('./pages/admin/AdminItemsPage'));
const AdminClaimsPage = lazy(() => import('./pages/admin/AdminClaimsPage'));
const AdminRecoveriesPage = lazy(() => import('./pages/admin/AdminRecoveriesPage'));

const PageLoader = () => (
  <div className="min-h-[40vh] flex items-center justify-center">
    <div className="w-8 h-8 border-4 border-deep-indigo border-t-transparent rounded-full animate-spin" />
  </div>
);

const AnimatedRoutes = () => {
  const location = useLocation();
  const wrap = (node) => (
    <PageTransition key={location.pathname}>
      <Suspense fallback={<PageLoader />}>{node}</Suspense>
    </PageTransition>
  );

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname.split('/')[1] || 'root'}>
        {/* Public Layout */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={wrap(<LandingPage />)} />
          <Route path="/login" element={wrap(<LoginPage />)} />
          <Route path="/register" element={wrap(<RegisterPage />)} />
          <Route path="/explore" element={wrap(<ExploreItemsPage />)} />
          <Route path="/items/:id" element={wrap(<ItemDetailsPage />)} />
        </Route>

        {/* Customer Layout */}
        <Route
          element={
            <ProtectedRoute>
              <CustomerLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={wrap(<CustomerDashboard />)} />
          <Route path="/report-lost" element={wrap(<ReportLostPage />)} />
          <Route path="/report-found" element={wrap(<ReportFoundPage />)} />
          <Route path="/matches" element={wrap(<PotentialMatchesPage />)} />
          <Route path="/my-reports" element={wrap(<MyReportsPage />)} />
          <Route path="/claims" element={wrap(<ClaimsRecoveryPage />)} />
          <Route path="/messages" element={wrap(<MessagesPage />)} />
          <Route path="/notifications" element={wrap(<NotificationsPage />)} />
          <Route path="/profile" element={wrap(<ProfilePage />)} />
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
          <Route index element={wrap(<AdminOverviewPage />)} />
          <Route path="users" element={wrap(<AdminUsersPage />)} />
          <Route path="items" element={wrap(<AdminItemsPage />)} />
          <Route path="claims" element={wrap(<AdminClaimsPage />)} />
          <Route path="recoveries" element={wrap(<AdminRecoveriesPage />)} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );
};

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <NotificationProvider>
              <CursorEffects />
              <BrowserRouter>
                <AnimatedRoutes />
              </BrowserRouter>
            </NotificationProvider>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}

export default App;
