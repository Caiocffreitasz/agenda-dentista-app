import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Login from './pages/login';
import Dashboard from './pages/Dashboard';
import PatientsPage from './pages/Patients';
import HistoryPage from './pages/HistoryPage';
import UsersPage from './pages/UsersPage'; // <-- Importa a nova página
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';

function App() {
  return (
    <Router>
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} newestOnTop={false} closeOnClick rtl={false} pauseOnFocusLoss draggable pauseOnHover theme="colored" />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route index element={<Dashboard />} /> 
          <Route path="pacientes" element={<PatientsPage />} /> 
          <Route path="historico" element={<HistoryPage />} />
          <Route path="usuarios" element={<UsersPage />} /> {/* <-- Adiciona a nova rota */}
        </Route>
      </Routes>
    </Router>
  );
}

export default App;