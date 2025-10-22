// src/components/Dashboard.js - VERSIÓN MÍNIMA CORREGIDA
import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const { user, isAdmin } = useAuth();

  return (
    <div className="container">
      <div className="row justify-content-center">
        <div className="col-lg-8">
          <div className="dashboard-container">
            <h1 className="mb-4 text-center fw-bold">Sistema de Gestión de Inventario</h1>
            <p className="text-center text-muted mb-5">
              Bienvenido, {user?.first_name} {user?.last_name}
            </p>

            <div className="list-group">
              {/* Inventario - TODOS */}
              <Link to="/inventario" className="list-group-item list-group-item-action">
                <div className="d-flex w-100 justify-content-between align-items-center">
                  <div>
                    <h5 className="mb-1">
                      <i className="bi bi-list-ul text-primary me-2"></i>
                      Inventario
                    </h5>
                    <p className="mb-1 text-muted">Visualizar productos en inventario</p>
                  </div>
                  <i className="bi bi-chevron-right"></i>
                </div>
              </Link>

              {/* Lista de productos - TODOS */}
              <Link to="/productos" className="list-group-item list-group-item-action">
                <div className="d-flex w-100 justify-content-between align-items-center">
                  <div>
                    <h5 className="mb-1">
                      <i className="bi bi-box text-info me-2"></i>
                      Lista de Productos
                    </h5>
                    <p className="mb-1 text-muted">Gestionar catálogo de productos</p>
                  </div>
                  <i className="bi bi-chevron-right"></i>
                </div>
              </Link>

              {/* Registrar ingreso - TODOS */}
              <Link to="/movimientos/ingreso" className="list-group-item list-group-item-action">
                <div className="d-flex w-100 justify-content-between align-items-center">
                  <div>
                    <h5 className="mb-1">
                      <i className="bi bi-arrow-down-circle text-success me-2"></i>
                      Registrar Ingreso
                    </h5>
                    <p className="mb-1 text-muted">Añadir productos al inventario</p>
                  </div>
                  <i className="bi bi-chevron-right"></i>
                </div>
              </Link>

              {/* Registrar egreso - TODOS */}
              <Link to="/movimientos/egreso" className="list-group-item list-group-item-action">
                <div className="d-flex w-100 justify-content-between align-items-center">
                  <div>
                    <h5 className="mb-1">
                      <i className="bi bi-arrow-up-circle text-danger me-2"></i>
                      Registrar Egreso
                    </h5>
                    <p className="mb-1 text-muted">Retirar productos del inventario</p>
                  </div>
                  <i className="bi bi-chevron-right"></i>
                </div>
              </Link>

              {/* Alertas - TODOS */}
              <Link to="/alertas" className="list-group-item list-group-item-action">
                <div className="d-flex w-100 justify-content-between align-items-center">
                  <div>
                    <h5 className="mb-1">
                      <i className="bi bi-bell text-warning me-2"></i>
                      Alertas
                    </h5>
                    <p className="mb-1 text-muted">Ver alertas de stock y caducidad</p>
                  </div>
                  <i className="bi bi-chevron-right"></i>
                </div>
              </Link>

              {/* OPCIONES DE ADMINISTRADOR */}
              {isAdmin() && (
                <>
                  <div className="list-group-item bg-light">
                    <small className="text-muted fw-bold">ADMINISTRACIÓN</small>
                  </div>

                  {/* Gestionar categorías - SOLO ADMIN */}
                  <Link to="/categorias" className="list-group-item list-group-item-action">
                    <div className="d-flex w-100 justify-content-between align-items-center">
                      <div>
                        <h5 className="mb-1">
                          <i className="bi bi-tags text-info me-2"></i>
                          Gestionar Categorías
                        </h5>
                        <p className="mb-1 text-muted">Configurar categorías de productos</p>
                      </div>
                      <i className="bi bi-chevron-right"></i>
                    </div>
                  </Link>

                  {/* Gestionar usuarios - SOLO ADMIN */}
                  <Link to="/usuarios" className="list-group-item list-group-item-action">
                    <div className="d-flex w-100 justify-content-between align-items-center">
                      <div>
                        <h5 className="mb-1">
                          <i className="bi bi-people text-secondary me-2"></i>
                          Gestionar Usuarios
                        </h5>
                        <p className="mb-1 text-muted">Crear y administrar usuarios</p>
                      </div>
                      <i className="bi bi-chevron-right"></i>
                    </div>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;