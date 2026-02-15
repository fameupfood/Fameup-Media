





import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, Link, useSearchParams } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { UserRole } from './types';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import ForgotPassword from './pages/ForgotPassword';
import UserManagement from './pages/admin/UserManagement';
import CampaignManagement from './pages/admin/CampaignManagement';
import Settings from './pages/admin/Settings';
import BlogManagement from './pages/admin/BlogManagement';
import VerificationRequests from './pages/admin/VerificationRequests';
import MediatorDashboard from './pages/mediator/MediatorDashboard';
import AppAnalytics from './pages/admin/AppAnalytics'; // New

// Auth Pages (Imported to ensure latest versions are used)
import Login from './pages/Login';
import Register from './pages/Register';

// Public Pages
import Home from './pages/public/Home';
import About from './pages/public/About';
import Contact from './pages/public/Contact';
import Terms from './pages/public/Terms';
import Privacy from './pages/public/Privacy';
import BlogList from './pages/public/BlogList';
import BlogDetail from './pages/public/BlogDetail';
import VerifiedCreators from './pages/public/VerifiedCreators';

// Dashboard Blog Pages
import BlogFeed from './pages/feed/BlogFeed';
import BlogReader from './pages/feed/BlogReader';
import { db } from './services/database';

const ProtectedRoute = ({ children, user }: { children?: React.ReactNode, user: any }) => {
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
};

// Component to handle global tracking
const AppTracker = () => {
  const [searchParams] = useSearchParams();
  
  useEffect(() => {
    // Check for device tracking params passed by Android WebView
    const deviceId = searchParams.get('deviceId');
    const platform = searchParams.get('platform') as 'android' | 'ios' | 'web';
    const appVersion = searchParams.get('appVersion');

    if (deviceId && platform) {
      db.trackAppOpen(deviceId, platform, appVersion || '1.0');
    }
  }, [searchParams]);

  return null;
}

const App = () => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-500 text-sm">Loading Application...</p>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <AppTracker />
      <Routes>
        {/* PUBLIC ROUTES (Accessible by everyone) */}
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/blog" element={<BlogList />} />
        <Route path="/blog/:id" element={<BlogDetail />} />
        <Route path="/verified-creators" element={<VerifiedCreators />} />

        {/* AUTH ROUTES (Redirect if already logged in) */}
        <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <Login />} />
        <Route path="/register" element={user ? <Navigate to="/dashboard" /> : <Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* PROTECTED ROUTES */}
        <Route path="/dashboard" element={<ProtectedRoute user={user}><Layout><Dashboard /></Layout></ProtectedRoute>} />
        
        {/* Mediator Route */}
        {user?.role === UserRole.MEDIATOR && (
          <Route path="/mediator" element={<ProtectedRoute user={user}><Layout><MediatorDashboard /></Layout></ProtectedRoute>} />
        )}

        {/* Dashboard Blog Routes (Shared for all logged-in users) */}
        <Route path="/dashboard/blog" element={<ProtectedRoute user={user}><Layout><BlogFeed /></Layout></ProtectedRoute>} />
        <Route path="/dashboard/blog/:id" element={<ProtectedRoute user={user}><Layout><BlogReader /></Layout></ProtectedRoute>} />
        
        {/* Admin Routes */}
        {user?.role === UserRole.ADMIN && (
          <>
            <Route path="/admin/users" element={<ProtectedRoute user={user}><Layout><UserManagement /></Layout></ProtectedRoute>} />
            <Route path="/admin/campaigns" element={<ProtectedRoute user={user}><Layout><CampaignManagement /></Layout></ProtectedRoute>} />
            <Route path="/admin/verification" element={<ProtectedRoute user={user}><Layout><VerificationRequests /></Layout></ProtectedRoute>} />
            <Route path="/admin/blog" element={<ProtectedRoute user={user}><Layout><BlogManagement /></Layout></ProtectedRoute>} />
            <Route path="/admin/settings" element={<ProtectedRoute user={user}><Layout><Settings /></Layout></ProtectedRoute>} />
            <Route path="/admin/analytics" element={<ProtectedRoute user={user}><Layout><AppAnalytics /></Layout></ProtectedRoute>} />
          </>
        )}

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
};

export default App;