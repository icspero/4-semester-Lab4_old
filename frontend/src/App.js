import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import PrivateRoute from './PrivateRoute';
import Navbar from './components/Navbar';
import MyPatientsPage from './pages/MyPatientsPage';
import MedicalCardPage from './pages/MedicalCardPage';
import StaffPage from './pages/StaffPage';
import RolesPage from './pages/RolesPage';
import VisitorsPage from './pages/VisitorsPage';
import AccessLogPage from './pages/AccessLogPage';
import DoctorPatientPage from './pages/DoctorPatientPage';
import AllMedicalCardsPage from './pages/AllMedicalCardsPage';
import './App.css';

function App() {
  return (
    <div>
      <Navbar />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route path="/dashboard" element={
          <PrivateRoute>
            <DashboardPage />
          </PrivateRoute>
        } />
        <Route path="/patients" element={
          <PrivateRoute>
            <MyPatientsPage />
          </PrivateRoute>
        } />

        <Route path="/medicalcards/:id" element={
          <PrivateRoute>
            <MedicalCardPage />
          </PrivateRoute>
        } />
        
        <Route path="/staff" element={
          <PrivateRoute>
            <StaffPage />
          </PrivateRoute>
        } />
        <Route path="/roles" element={
          <PrivateRoute>
            <RolesPage />
          </PrivateRoute>
        } />
        <Route path="/visitors" element={
          <PrivateRoute>
            <VisitorsPage />
          </PrivateRoute>
        } />

        <Route path="/accesslogs" element={
          <PrivateRoute>
            <AccessLogPage />
          </PrivateRoute>
        } />
        <Route path="/doctor-patient" element={
          <PrivateRoute>
            <DoctorPatientPage />
          </PrivateRoute>
        } />

        <Route path="/medicalcards" element={
          <PrivateRoute>
            <AllMedicalCardsPage />
          </PrivateRoute>
        } />

        <Route path="*" element={<Navigate to="/dashboard" />} />
      </Routes>
    </div>
  );
}

export default App;
