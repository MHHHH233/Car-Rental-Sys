/**
 * BouziCars — Route Configuration
 */
import { lazy, Suspense } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { LoadingScreen } from '../components/common';
import { ProtectedRoute, AdminRoute, GuestRoute } from './guards';
import PublicLayout from '../layouts/PublicLayout';
import DashboardLayout from '../layouts/DashboardLayout';
import AdminLayout from '../layouts/AdminLayout';

/* Lazy load all pages */
const LandingPage = lazy(() => import('../pages/public/LandingPage'));
const CarsListingPage = lazy(() => import('../pages/public/CarsListingPage'));
const CarDetailsPage = lazy(() => import('../pages/public/CarDetailsPage'));
const AgenciesPage = lazy(() => import('../pages/public/AgenciesPage'));
const ContactPage = lazy(() => import('../pages/public/ContactPage'));
const AboutPage = lazy(() => import('../pages/public/AboutPage'));
const LoginPage = lazy(() => import('../pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('../pages/auth/RegisterPage'));
const DashboardHome = lazy(() => import('../pages/dashboard/DashboardHome'));
const MyReservations = lazy(() => import('../pages/dashboard/MyReservations'));
const DocumentsPage = lazy(() => import('../pages/dashboard/DocumentsPage'));
const LoyaltyPage = lazy(() => import('../pages/dashboard/LoyaltyPage'));
const NotificationsPage = lazy(() => import('../pages/dashboard/NotificationsPage'));
const ProfilePage = lazy(() => import('../pages/dashboard/ProfilePage'));
const AdminAnalytics = lazy(() => import('../pages/admin/AdminAnalytics'));
const AdminReservations = lazy(() => import('../pages/admin/AdminReservations'));
const AdminCars = lazy(() => import('../pages/admin/AdminCars'));
const AdminUsers = lazy(() => import('../pages/admin/AdminUsers'));
const AdminReviews = lazy(() => import('../pages/admin/AdminReviews'));
const AdminAgencies = lazy(() => import('../pages/admin/AdminAgencies'));
const NotFoundPage = lazy(() => import('../pages/errors/NotFoundPage'));

function S({ children }) {
  return <Suspense fallback={<LoadingScreen />}>{children}</Suspense>;
}

export const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [
      { path: '/', element: <S><LandingPage /></S> },
      { path: '/cars', element: <S><CarsListingPage /></S> },
      { path: '/cars/:id', element: <S><CarDetailsPage /></S> },
      { path: '/agencies', element: <S><AgenciesPage /></S> },
      { path: '/contact', element: <S><ContactPage /></S> },
      { path: '/about', element: <S><AboutPage /></S> },
      { path: '/login', element: <S><GuestRoute><LoginPage /></GuestRoute></S> },
      { path: '/register', element: <S><GuestRoute><RegisterPage /></GuestRoute></S> },
      { path: '*', element: <S><NotFoundPage /></S> },
    ],
  },
  {
    element: <ProtectedRoute><DashboardLayout /></ProtectedRoute>,
    children: [
      { path: '/dashboard', element: <S><DashboardHome /></S> },
      { path: '/dashboard/reservations', element: <S><MyReservations /></S> },
      { path: '/dashboard/documents', element: <S><DocumentsPage /></S> },
      { path: '/dashboard/loyalty', element: <S><LoyaltyPage /></S> },
      { path: '/dashboard/notifications', element: <S><NotificationsPage /></S> },
      { path: '/dashboard/profile', element: <S><ProfilePage /></S> },
    ],
  },
  {
    element: <AdminRoute><AdminLayout /></AdminRoute>,
    children: [
      { path: '/admin', element: <S><AdminAnalytics /></S> },
      { path: '/admin/reservations', element: <S><AdminReservations /></S> },
      { path: '/admin/cars', element: <S><AdminCars /></S> },
      { path: '/admin/users', element: <S><AdminUsers /></S> },
      { path: '/admin/reviews', element: <S><AdminReviews /></S> },
      { path: '/admin/agencies', element: <S><AdminAgencies /></S> },
    ],
  },
]);
