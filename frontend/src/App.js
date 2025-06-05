import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Container } from 'react-bootstrap';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import DataTable from './pages/DataTable';
import NavbarComponent from './components/NavbarComponent';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <AuthProvider>
      <div className="app-container">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<ProtectedRoute><Layout><Dashboard /></Layout></ProtectedRoute>} />
          <Route path="/data/:collectionName" element={<ProtectedRoute><Layout><DataTable /></Layout></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </AuthProvider>
  );
}

// Layout component with navbar
const Layout = ({ children }) => {
  return (
    <>
      <NavbarComponent />
      <Container fluid className="main-content">
        {children}
      </Container>
    </>
  );
};

export default App; 