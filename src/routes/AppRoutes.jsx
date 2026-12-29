import { Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute, PublicOnlyRoute } from './ProtectedRoute';
import UserLayout from '../components/layout/UserLayout';
import AdminLayout from '../components/layout/AdminLayout';
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import UserDashboardPage from '../pages/user/UserDashboardPage';
import BuildingsPage from '../pages/user/BuildingsPage';
import RoomsPage from '../pages/user/RoomsPage';
import RoomDetailPage from '../pages/user/RoomDetailPage';
import CreateBookingPage from '../pages/user/CreateBookingPage';
import BookingsHistoryPage from '../pages/user/BookingsHistoryPage';
import NotificationsPage from '../pages/user/NotificationsPage';
import ProfilePage from '../pages/user/ProfilePage';
import AdminDashboardPage from '../pages/admin/AdminDashboardPage';
import AdminBuildingsPage from '../pages/admin/AdminBuildingsPage';
import AdminRoomsPage from '../pages/admin/AdminRoomsPage';
import AdminFacilitiesPage from '../pages/admin/AdminFacilitiesPage';
import AdminSchedulesPage from '../pages/admin/AdminSchedulesPage';
import AdminBookingsPage from '../pages/admin/AdminBookingsPage';
import AdminProfilePage from '../pages/admin/AdminProfilePage';

export default function AppRoutes() {
  return (
    <Routes>
      {/* Default route ke Login */}
      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* Public Only (Login & Register) */}
      <Route element={<PublicOnlyRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      {/* Protected User Routes */}
      <Route element={<ProtectedRoute allowedRoles={['user']} />}>
        <Route element={<UserLayout />}>
          <Route path="/dashboard" element={<UserDashboardPage />} />
          <Route path="/buildings" element={<BuildingsPage />} />
          <Route path="/rooms" element={<RoomsPage />} />
          <Route path="/rooms/:id" element={<RoomDetailPage />} />
          <Route path="/bookings" element={<BookingsHistoryPage />} />
          <Route path="/bookings/create" element={<CreateBookingPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Route>
      </Route>

      {/* Protected Admin Routes */}
      <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboardPage />} />
          <Route path="buildings" element={<AdminBuildingsPage />} />
          <Route path="rooms" element={<AdminRoomsPage />} />
          <Route path="facilities" element={<AdminFacilitiesPage />} />
          <Route path="schedules" element={<AdminSchedulesPage />} />
          <Route path="bookings" element={<AdminBookingsPage />} />
          <Route path="profile" element={<AdminProfilePage />} />
        </Route>
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
