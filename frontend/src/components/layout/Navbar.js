import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Navbar as BSNavbar, Nav, Container, Badge, Dropdown, NavDropdown } from 'react-bootstrap';
import { useAuth } from '../../context/AuthContext';
import { alertaService } from '../../services/api';

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [alertasCount, setAlertasCount] = useState(0);

  useEffect(() => {
    cargarAlertas();
    const interval = setInterval(cargarAlertas, 30000); // Actualizar cada 30 segundos
    return () => clearInterval(interval);
  }, []);

  const cargarAlertas = async () => {
    try {
      const response = await alertaService.getNoLeidas();
      setAlertasCount(response.data.length);
    } catch (error) {
      console.error('Error al cargar alertas:', error);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => {
    return location.pathname === path ? 'active' : '';
  };

  return (
    <BSNavbar bg="dark" variant="dark" expand="lg" className="mb-4">
      <Container fluid>
        <BSNavbar.Brand as={Link} to="/dashboard">
          <i className="bi bi-box-seam me-2"></i>
          Sistema de Inventario
        </BSNavbar.Brand>
        
        <BSNavbar.Toggle aria-controls="navbar-nav" />
        
        <BSNavbar.Collapse id="navbar-nav">
          <Nav className="me-auto">
            <Nav.Link as={Link} to="/dashboard" className={isActive('/dashboard')}>
              <i className="bi bi-speedometer2 me-1"></i>
              Dashboard
            </Nav.Link>
            
            <Nav.Link as={Link} to="/productos" className={isActive('/productos')}>
              <i className="bi bi-box me-1"></i>
              Productos
            </Nav.Link>
            
            <Nav.Link as={Link} to="/categorias" className={isActive('/categorias')}>
              <i className="bi bi-tags me-1"></i>
              Categorías
            </Nav.Link>
            
            <Nav.Link as={Link} to="/movimientos/ingreso" className={isActive('/movimientos/ingreso')}>
              <i className="bi bi-arrow-left-right me-1"></i>
               Movimientos
            </Nav.Link>
            
            <Nav.Link as={Link} to="/alertas" className={isActive('/alertas')}>
              <i className="bi bi-bell me-1"></i>
              Alertas
              {alertasCount > 0 && (
                <Badge bg="danger" className="ms-1">
                  {alertasCount}
                </Badge>
              )}
            </Nav.Link>
            
            {isAdmin() && (
              <Nav.Link as={Link} to="/usuarios" className={isActive('/usuarios')}>
                <i className="bi bi-people me-1"></i>
                Usuarios
              </Nav.Link>
            )}
          </Nav>
          
          <Nav>
            <NavDropdown
              title={
                <>
                  <i className="bi bi-person-circle me-1"></i>
                  {user?.username}
                  {isAdmin() && <Badge bg="warning" text="dark" className="ms-2">Admin</Badge>}
                </>
              }
              id="user-dropdown"
              align="end"
            >
              <NavDropdown.Item disabled>
                <small className="text-muted">
                  {user?.first_name} {user?.last_name}
                </small>
              </NavDropdown.Item>
              <NavDropdown.Item disabled>
                <small className="text-muted">{user?.email}</small>
              </NavDropdown.Item>
              <NavDropdown.Divider />
              <NavDropdown.Item onClick={handleLogout}>
                <i className="bi bi-box-arrow-right me-2"></i>
                Cerrar Sesión
              </NavDropdown.Item>
            </NavDropdown>
          </Nav>
        </BSNavbar.Collapse>
      </Container>
    </BSNavbar>
  );
};

export default Navbar;