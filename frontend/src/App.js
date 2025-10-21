import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import './style.css';

// Componentes
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import Dashboard from './components/Dashboard';
import Navbar from './components/layout/Navbar';
import Productos from './components/productos/Productos';
import ProductoForm from './components/productos/ProductoForm';
import Inventario from './components/productos/Inventario';
import Categorias from './components/categorias/Categorias';
import Movimientos from './components/movimientos/Movimientos';
import MovimientoForm from './components/movimientos/MovimientoForm';
import Alertas from './components/alertas/Alertas';
import Usuarios from './components/usuarios/Usuarios';

// Componente para rutas protegidas
const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Cargando...</span>
        </div>
      </div>
    );
  }

  return user ? children : <Navigate to="/login" />;
};

// Componente para rutas de solo admin
const AdminRoute = ({ children }) => {
  const { user, loading, isAdmin } = useAuth();

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Cargando...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  return isAdmin() ? children : <Navigate to="/dashboard" />;
};

// Layout principal
const MainLayout = ({ children }) => {
  return (
    <>
      <Navbar />
      <div className="container-fluid">
        <div className="row">
          <main className="col-md-12 ms-sm-auto px-md-4 py-4">
            {children}
          </main>
        </div>
      </div>
    </>
  );
};

function AppRoutes() {
  return (
    <Router>
      <Routes>
        {/* Rutas públicas */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Dashboard */}
        <Route
          path="/dashboard"
          element={
            <PrivateRoute>
              <MainLayout>
                <Dashboard />
              </MainLayout>
            </PrivateRoute>
          }
        />

        {/* Inventario (vista completa) */}
        <Route
          path="/inventario"
          element={
            <PrivateRoute>
              <MainLayout>
                <Inventario />
              </MainLayout>
            </PrivateRoute>
          }
        />

        {/* Productos (catálogo) */}
        <Route
          path="/productos"
          element={
            <PrivateRoute>
              <MainLayout>
                <Productos />
              </MainLayout>
            </PrivateRoute>
          }
        />

        {/* Agregar producto (solo admin) */}
        <Route
          path="/productos/nuevo"
          element={
            <AdminRoute>
              <MainLayout>
                <ProductoForm />
              </MainLayout>
            </AdminRoute>
          }
        />

        {/* Editar producto (solo admin) */}
        <Route
          path="/productos/editar/:id"
          element={
            <AdminRoute>
              <MainLayout>
                <ProductoForm />
              </MainLayout>
            </AdminRoute>
          }
        />

        {/* Categorías */}
        <Route
          path="/categorias"
          element={
            <PrivateRoute>
              <MainLayout>
                <Categorias />
              </MainLayout>
            </PrivateRoute>
          }
        />

        {/* Movimientos (lista) */}
        <Route
          path="/movimientos"
          element={
            <PrivateRoute>
              <MainLayout>
                <Movimientos />
              </MainLayout>
            </PrivateRoute>
          }
        />

        {/* Registrar movimiento (ingreso/egreso) */}
        <Route
          path="/movimientos/nuevo"
          element={
            <PrivateRoute>
              <MainLayout>
                <MovimientoForm />
              </MainLayout>
            </PrivateRoute>
          }
        />

        {/* Alertas */}
        <Route
          path="/alertas"
          element={
            <PrivateRoute>
              <MainLayout>
                <Alertas />
              </MainLayout>
            </PrivateRoute>
          }
        />

        {/* Usuarios (solo admin) */}
        <Route
          path="/usuarios"
          element={
            <AdminRoute>
              <MainLayout>
                <Usuarios />
              </MainLayout>
            </AdminRoute>
          }
        />

        {/* Redirección por defecto */}
        <Route path="/" element={<Navigate to="/dashboard" />} />
        <Route path="*" element={<Navigate to="/dashboard" />} />
      </Routes>
    </Router>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppRoutes />
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
    </AuthProvider>
  );
}

export default App;