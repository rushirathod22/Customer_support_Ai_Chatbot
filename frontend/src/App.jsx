import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./hooks/useAuth.jsx";
import { ThemeProvider } from "./hooks/useTheme.jsx";
import DashboardLayout from "./layouts/DashboardLayout.jsx";

// Import Pages
import LandingPage from "./pages/LandingPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import CustomerDashboard from "./pages/CustomerDashboard.jsx";
import ChatbotPage from "./pages/ChatbotPage.jsx";
import TicketPage from "./pages/TicketPage.jsx";
import KnowledgeBasePage from "./pages/KnowledgeBasePage.jsx";
import SchedulingPage from "./pages/SchedulingPage.jsx";
import ProfilePage from "./pages/ProfilePage.jsx";

// Import Admin Pages
import AdminDashboard from "./pages/AdminDashboard.jsx";
import AdminTickets from "./pages/AdminTickets.jsx";
import AdminKnowledgeBase from "./pages/AdminKnowledgeBase.jsx";
import AdminVisits from "./pages/AdminVisits.jsx";

// Route guard for authenticated users
function ProtectedRoute({ children }) {
  const { token, loading } = useAuth();
  
  if (loading) {
    return <div className="min-h-screen grid place-items-center bg-slate-50 dark:bg-slate-950 text-slate-400">Verifying session...</div>;
  }
  
  if (!token) {
    return <Navigate to="/landing" replace />;
  }
  
  return <DashboardLayout>{children}</DashboardLayout>;
}

// Route guard for operations admins
function AdminRoute({ children }) {
  const { token, isAdmin, loading } = useAuth();
  
  if (loading) {
    return <div className="min-h-screen grid place-items-center bg-slate-50 dark:bg-slate-950 text-slate-400">Verifying administrator permissions...</div>;
  }
  
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  
  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }
  
  return <DashboardLayout>{children}</DashboardLayout>;
}

// Redirect logged-in users away from auth pages
function PublicRoute({ children }) {
  const { token, isAdmin, loading } = useAuth();
  
  if (loading) return null;
  
  if (token) {
    return <Navigate to={isAdmin ? "/admin" : "/"} replace />;
  }
  
  return children;
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <div className="min-h-screen bg-slate-50 text-slate-950 transition-colors duration-300 dark:bg-solar-dark dark:text-white">
          <BrowserRouter>
            <Routes>
              {/* Public Marketing Landing */}
              <Route path="/landing" element={
                <PublicRoute>
                  <LandingPage />
                </PublicRoute>
              } />

              {/* Guest Authentication */}
              <Route path="/login" element={
                <PublicRoute>
                  <LoginPage />
                </PublicRoute>
              } />
              
              <Route path="/register" element={
                <PublicRoute>
                  <RegisterPage />
                </PublicRoute>
              } />

              {/* Protected Customer Routes */}
              <Route path="/" element={
                <ProtectedRoute>
                  <CustomerDashboard />
                </ProtectedRoute>
              } />

              <Route path="/chat" element={
                <ProtectedRoute>
                  <ChatbotPage />
                </ProtectedRoute>
              } />

              <Route path="/tickets" element={
                <ProtectedRoute>
                  <TicketPage />
                </ProtectedRoute>
              } />

              <Route path="/kb" element={
                <ProtectedRoute>
                  <KnowledgeBasePage />
                </ProtectedRoute>
              } />

              <Route path="/schedule" element={
                <ProtectedRoute>
                  <SchedulingPage />
                </ProtectedRoute>
              } />

              <Route path="/profile" element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              } />

              {/* Protected Operations Admin Routes */}
              <Route path="/admin" element={
                <AdminRoute>
                  <AdminDashboard />
                </AdminRoute>
              } />

              <Route path="/admin/tickets" element={
                <AdminRoute>
                  <AdminTickets />
                </AdminRoute>
              } />

              <Route path="/admin/kb" element={
                <AdminRoute>
                  <AdminKnowledgeBase />
                </AdminRoute>
              } />

              <Route path="/admin/visits" element={
                <AdminRoute>
                  <AdminVisits />
                </AdminRoute>
              } />

              {/* Catch-all redirect */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </div>
      </AuthProvider>
    </ThemeProvider>
  );
}
