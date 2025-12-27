import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Maintenance from './pages/Maintenance';
import Calendar from './pages/Calendar';
import Equipment from './pages/Equipment';
import Reporting from './pages/Reporting';
import Teams from './pages/Teams';
import WorkCenters from './pages/WorkCenters';
import ProtectedRoute from './components/ProtectedRoute';
import './index.css';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        <Route path="/dashboard" element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } />
        <Route path="/maintenance" element={
          <ProtectedRoute>
            <Maintenance />
          </ProtectedRoute>
        } />
        <Route path="/calendar" element={
          <ProtectedRoute>
            <Calendar />
          </ProtectedRoute>
        } />
        <Route path="/equipment" element={
          <ProtectedRoute>
            <Equipment />
          </ProtectedRoute>
        } />
        <Route path="/work-centers" element={
          <ProtectedRoute>
            <WorkCenters />
          </ProtectedRoute>
        } />
        <Route path="/reporting" element={
          <ProtectedRoute>
            <Reporting />
          </ProtectedRoute>
        } />
        <Route path="/teams" element={
          <ProtectedRoute>
            <Teams />
          </ProtectedRoute>
        } />
      </Routes>
    </Router>
  );
}

export default App;
