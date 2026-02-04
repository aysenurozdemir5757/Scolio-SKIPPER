import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Profile } from './pages/Profile';
import { Exercises } from './pages/Exercises';
import { AIPractice } from './pages/AIPractice';
import { DailyTracker } from './pages/DailyTracker';
import { Physiotherapists } from './pages/Physiotherapists';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route path="/" element={<Home />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/exercises" element={<Exercises />} />
              <Route path="/daily-tracker" element={<DailyTracker />} />
              <Route path="/physiotherapists" element={<Physiotherapists />} />
            </Route>
            {/* Full-screen AI Practice page without Layout */}
            <Route path="/practice/:exerciseId" element={<AIPractice />} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;