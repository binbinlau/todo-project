import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { OrderProvider } from './context/OrderContext';
import { AuthProvider, ProtectedRoute } from './context/AuthContext';
import { LogProvider } from './context/LogContext';
import OrderListPage from './pages/OrderListPage';
import OrderDetailPage from './pages/OrderDetailPage';
import OrderEditPage from './pages/OrderEditPage';
import LoginPage from './pages/LoginPage';
import OrderLogsPage from './pages/OrderLogsPage';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <LogProvider>
        <OrderProvider>
          <Router>
            <div className="app-container">
              <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/" element={<ProtectedRoute><OrderListPage /></ProtectedRoute>} />
              <Route path="/order/new" element={<ProtectedRoute><OrderEditPage /></ProtectedRoute>} />
              <Route path="/order/:id" element={<ProtectedRoute><OrderDetailPage /></ProtectedRoute>} />
              <Route path="/order/edit/:id" element={<ProtectedRoute><OrderEditPage /></ProtectedRoute>} />
              <Route path="/logs" element={<ProtectedRoute><OrderLogsPage /></ProtectedRoute>} />
              </Routes>
            </div>
          </Router>
        </OrderProvider>
      </LogProvider>
    </AuthProvider>
  );
}

export default App;
