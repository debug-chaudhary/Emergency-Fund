import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Campaigns from './pages/Campaigns';
import Contribute from './pages/Contribute';
import Voting from './pages/Voting';
import Borrow from './pages/Borrow';
import Repay from './pages/Repay';
import Transactions from './pages/Transactions';
import Admin from './pages/Admin';

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="campaigns" element={<Campaigns />} />
            <Route path="contribute" element={<Contribute />} />
            <Route path="voting" element={<Voting />} />
            <Route path="borrow" element={<Borrow />} />
            <Route path="repay" element={<Repay />} />
            <Route path="transactions" element={<Transactions />} />
            <Route path="group-activity" element={<Transactions />} />
            <Route path="admin" element={<Admin />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
