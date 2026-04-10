/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Home } from './pages/Home';
import { ItemsPage } from './pages/ItemsPage';
import { ItemForm } from './components/ItemForm';
import { ItemDetail } from './pages/ItemDetail';
import { Login, Signup } from './pages/Auth';
import { Dashboard } from './pages/Dashboard';
import { AuthProvider, useAuth } from './contexts/AuthContext';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" />;
}

function AppContent() {
  return (
    <div className="min-h-screen bg-zinc-50 font-sans text-zinc-900">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          
          <Route path="/" element={
            <ProtectedRoute>
              <Home />
            </ProtectedRoute>
          } />
          
          <Route path="/lost" element={
            <ProtectedRoute>
              <ItemsPage type="lost" />
            </ProtectedRoute>
          } />
          
          <Route path="/found" element={
            <ProtectedRoute>
              <ItemsPage type="found" />
            </ProtectedRoute>
          } />
          
          <Route path="/item/:id" element={
            <ProtectedRoute>
              <ItemDetail />
            </ProtectedRoute>
          } />
          
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } />
          
          <Route path="/post-lost" element={
            <ProtectedRoute>
              <div className="py-12"><ItemForm type="lost" /></div>
            </ProtectedRoute>
          } />
          
          <Route path="/post-found" element={
            <ProtectedRoute>
              <div className="py-12"><ItemForm type="found" /></div>
            </ProtectedRoute>
          } />

          {/* Fallback to home */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
      
      <footer className="border-t border-black/5 bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <p className="text-sm text-zinc-500">
            © {new Date().getFullYear()} Campus Lost & Found Management System. Built for students, by students.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}
