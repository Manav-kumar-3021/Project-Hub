import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';

// Safe lazy loader that handles dynamic import failures gracefully (e.g. after rebuilds/re-deployments)
const safeLazy = (importFn) => {
  return lazy(async () => {
    try {
      return await importFn();
    } catch (error) {
      console.error('Failed to load dynamic chunk, forcing reload...', error);
      const lastReload = localStorage.getItem('last_chunk_reload');
      const now = Date.now();
      if (!lastReload || now - parseInt(lastReload, 10) > 10000) {
        localStorage.setItem('last_chunk_reload', now.toString());
        window.location.reload();
      }
      throw error;
    }
  });
};

// Layouts
const MainLayout = safeLazy(() => import('@/components/layout/MainLayout'));
const AuthLayout = safeLazy(() => import('@/components/layout/AuthLayout'));

// Auth Pages
const LoginPage = safeLazy(() => import('@/pages/LoginPage'));
const RegisterPage = safeLazy(() => import('@/pages/RegisterPage'));
const ForgotPasswordPage = safeLazy(() => import('@/pages/ForgotPasswordPage'));
const ResetPasswordPage = safeLazy(() => import('@/pages/ResetPasswordPage'));
const VerifyEmailPage = safeLazy(() => import('@/pages/VerifyEmailPage'));

// App Pages
const LandingPage = safeLazy(() => import('@/pages/LandingPage'));
const ProjectListPage = safeLazy(() => import('@/pages/ProjectListPage'));
const ProjectDetailPage = safeLazy(() => import('@/pages/ProjectDetailPage'));
const CreateProjectPage = safeLazy(() => import('@/pages/CreateProjectPage'));
const DashboardPage = safeLazy(() => import('@/pages/DashboardPage'));
const ProfilePage = safeLazy(() => import('@/pages/ProfilePage'));
const SearchPage = safeLazy(() => import('@/pages/SearchPage'));
const RecruiterSearchPage = safeLazy(() => import('@/pages/RecruiterSearchPage'));
const AdminPanel = safeLazy(() => import('@/pages/AdminPanel'));

// Route Guards
import ProtectedRoute from '@/routes/ProtectedRoute';
import GuestRoute from '@/routes/GuestRoute';

const PageFallback = () => (
  <div style={{
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    background: 'var(--color-ink-950)',
    color: 'var(--color-text-mid)',
    fontFamily: 'var(--font-body)',
  }}>
    Loading...
  </div>
);

export const router = createBrowserRouter([
  {
    path: '/',
    element: (
      <Suspense fallback={<PageFallback />}>
        <LandingPage />
      </Suspense>
    ),
  },
  {
    element: (
      <Suspense fallback={<PageFallback />}>
        <GuestRoute>
          <AuthLayout />
        </GuestRoute>
      </Suspense>
    ),
    children: [
      { path: '/login', element: <Suspense fallback={<PageFallback />}><LoginPage /></Suspense> },
      { path: '/register', element: <Suspense fallback={<PageFallback />}><RegisterPage /></Suspense> },
      { path: '/forgot-password', element: <Suspense fallback={<PageFallback />}><ForgotPasswordPage /></Suspense> },
      { path: '/reset-password', element: <Suspense fallback={<PageFallback />}><ResetPasswordPage /></Suspense> },
      { path: '/verify-email', element: <Suspense fallback={<PageFallback />}><VerifyEmailPage /></Suspense> },
    ],
  },
  {
    element: (
      <Suspense fallback={<PageFallback />}>
        <MainLayout />
      </Suspense>
    ),
    children: [
      { path: '/explore', element: <Suspense fallback={<PageFallback />}><ProjectListPage /></Suspense> },
      { path: '/projects/:slug', element: <Suspense fallback={<PageFallback />}><ProjectDetailPage /></Suspense> },
      { path: '/u/:username', element: <Suspense fallback={<PageFallback />}><ProfilePage /></Suspense> },
      { path: '/search', element: <Suspense fallback={<PageFallback />}><SearchPage /></Suspense> },
      { path: '/recruiter', element: <Suspense fallback={<PageFallback />}><RecruiterSearchPage /></Suspense> },
      {
        path: '/create',
        element: (
          <Suspense fallback={<PageFallback />}>
            <ProtectedRoute>
              <CreateProjectPage />
            </ProtectedRoute>
          </Suspense>
        ),
      },
      {
        path: '/dashboard',
        element: (
          <Suspense fallback={<PageFallback />}>
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          </Suspense>
        ),
      },
      {
        path: '/admin',
        element: (
          <Suspense fallback={<PageFallback />}>
            <ProtectedRoute>
              <AdminPanel />
            </ProtectedRoute>
          </Suspense>
        ),
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]);
