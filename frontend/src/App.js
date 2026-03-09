import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import './App.css';

import Login from './pages/Login';
import Register from './pages/Register';
import KidLogin from './pages/KidLogin';
import Dashboard from './pages/Dashboard';
import Kids from './pages/Kids';
import Tasks from './pages/Tasks';
import Rewards from './pages/Rewards';
import Habits from './pages/Habits';
import Approvals from './pages/Approvals';
import Progress from './pages/Progress';
import FaceSetup from './pages/FaceSetup';
import KidDashboard from './pages/KidDashboard';
import KidTasks from './pages/KidTasks';
import KidRewards from './pages/KidRewards';
import KidHabits from './pages/KidHabits';
import KidBadges from './pages/KidBadges';

function PrivateRoute({ children, requireParent, requireKid }) {
  const { user, kid, loading } = useAuth();
  if (loading) return <div className="loading"><div className="spinner"/>Loading...</div>;
  if (requireParent && !user) return <Navigate to="/login" />;
  if (requireKid && !kid) return <Navigate to="/kid-login" />;
  if (!requireParent && !requireKid && !user && !kid) return <Navigate to="/login" />;
  return children;
}

function AppRoutes() {
  const { user, kid } = useAuth();
  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to="/dashboard" /> : <Register />} />
      <Route path="/kid-login" element={kid ? <Navigate to="/kid-dashboard" /> : <KidLogin />} />

      {/* Parent routes */}
      <Route path="/dashboard" element={<PrivateRoute requireParent><Dashboard /></PrivateRoute>} />
      <Route path="/kids" element={<PrivateRoute requireParent><Kids /></PrivateRoute>} />
      <Route path="/tasks" element={<PrivateRoute requireParent><Tasks /></PrivateRoute>} />
      <Route path="/rewards" element={<PrivateRoute requireParent><Rewards /></PrivateRoute>} />
      <Route path="/habits" element={<PrivateRoute requireParent><Habits /></PrivateRoute>} />
      <Route path="/approvals" element={<PrivateRoute requireParent><Approvals /></PrivateRoute>} />
      <Route path="/progress" element={<PrivateRoute requireParent><Progress /></PrivateRoute>} />
      <Route path="/face-setup" element={<PrivateRoute requireParent><FaceSetup /></PrivateRoute>} />

      {/* Kid routes */}
      <Route path="/kid-dashboard" element={<PrivateRoute requireKid><KidDashboard /></PrivateRoute>} />
      <Route path="/kid-tasks" element={<PrivateRoute requireKid><KidTasks /></PrivateRoute>} />
      <Route path="/kid-rewards" element={<PrivateRoute requireKid><KidRewards /></PrivateRoute>} />
      <Route path="/kid-habits" element={<PrivateRoute requireKid><KidHabits /></PrivateRoute>} />
      <Route path="/kid-badges" element={<PrivateRoute requireKid><KidBadges /></PrivateRoute>} />

      {/* Default */}
      <Route path="/" element={user ? <Navigate to="/dashboard" /> : kid ? <Navigate to="/kid-dashboard" /> : <Navigate to="/login" />} />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}
