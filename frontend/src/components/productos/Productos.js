// src/components/productos/Productos.js
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Table, Button, Form, InputGroup } from 'react-bootstrap';
import { productoService } from '../../services/api';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';

const Productos = () => {
  const [productos, setProductos] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [categoriaFiltro, setCategoriaFiltro] = useState('');
  const [filtroSeleccionado, setFiltroSeleccionado] = useState('SKU');
  const [loading, setLoading] = useState(true);
  const { isAdmin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    cargarProductos();
  }, []);

  const cargarProductos = async (filtros = {}) => {
    try {
      const params = { ...filtros };
      if (busqueda) params.search = busqueda;
      if (categoriaFiltro) params.categoria = categoriaFiltro;
      
      const response = await productoService.getAll(params);
      setProductos(response.data);
      setLoading(false);
    } catch (error) {
      toast.error('Error al cargar productos');
      setLoading(false);
    }
  };

  const handleBuscar = (e) => {
    e.preventDefault();
    cargarProductos();
  };

  const handleFiltroChange = (filtro) => {
    setFiltroSeleccionado(filtro);
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary"></div>
      </div>
    );
  }

  return (
    <div className="container position-relative">
      <Link to="/dashboard" className="btn btn-link position-absolute top-0 start-0 mt-3 ms-3 text-decoration-none">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" 
             className="bi bi-arrow-left-short" viewBox="0 0 16 16">
          <path fillRule="evenodd" d="M12 8a.5.5 0 0 1-.5.5H5.707l2.147 2.146a.5.5 0 0 1-.708.708l-3-3a.5.5 0 0 1 0-.708l3-3a.5.5 0 1 1 .708.708L5.707 7.5H11.5a.5.5 0 0 1 .5.5z"/>
        </svg>
        Regresar
      </Link>

      <div className="row justify-content-center">
        <div className="col-lg-12">
          <div className="busqueda-container">
            <h2 className="mb-4 text-center">Catálogo de productos</h2>
            
            {/* Filtros de búsqueda */}
            <Form onSubmit={handleBuscar}>
              <div className="row g-3 mb-4 align-items-center">
                <div className="col-md-5">
                  <InputGroup>
                    <Button className="btn btn-outline-secondary dropdown-toggle" 
                            type="button" 
                            data-bs-toggle="dropdown" 
                            aria-expanded="false">
                      {filtroSeleccionado}
                    </Button>
                    <ul className="dropdown-menu">
                      <li><a className="dropdown-item" href="#" onClick={() => handleFiltroChange('SKU')}>SKU</a></li>
                      <li><a className="dropdown-item" href="#" onClick={() => handleFiltroChange('Código')}>Código de barras</a></li>
                      <li><a className="dropdown-item" href="#" onClick={() => handleFiltroChange('Nombre')}>Nombre</a></li>
                    </ul>
                    <Form.Control
                      type="text"
                      placeholder={`Buscar por ${filtroSeleccionado.toLowerCase()}...`}
                      value={busqueda}
                      onChange={(e) => setBusqueda(e.target.value)}
                    />
                  </InputGroup>
                </div>
                
                <div className="col-md-3">
                  <Form.Select 
                    value={categoriaFiltro}
                    onChange={(e) => setCategoriaFiltro(e.target.value)}
                  >
                    <option value="">Todas las categorías</option>
                    {/* Las categorías se cargarían dinámicamente */}
                  </Form.Select>
                </div>
                
                <div className="col-md-2">
                  <Button type="submit" variant="primary" className="w-100">
                    Aplicar Filtros
                  </Button>
                </div>
                
                {isAdmin() && (
                  <div className="col-md-2">
                    <Button 
                      variant="success" 
                      className="w-100"
                      onClick={() => navigate('/productos/nuevo')}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" 
                           className="bi bi-plus-lg" viewBox="0 0 16 16">
                        <path fillRule="evenodd" d="M8 2a.5.5 0 0 1 .5.5v5h5a.5.5 0 0 1 0 1h-5v5a.5.5 0 0 1-1 0v-5h-5a.5.5 0 0 1 0-1h5v-5a.5.5 0 0 1 .5-.5z"/>
                      </svg>
                      {' '}Agregar
                    </Button>
                  </div>
                )}
              </div>
            </Form>

            {/* Tabla de productos */}
            <div className="table-inventario">
              <Table hover bordered className="align-middle">
                <thead className="table-dark">
                  <tr>
                    <th>SKU</th>
                    <th>Nombre</th>
                    <th>Categoría</th>
                    <th>Stock Actual</th>
                    <th>Precio</th>
                    {isAdmin() && <th>Acciones</th>}
                  </tr>
                </thead>
                <tbody>
                  {productos.length > 0 ? (
                    productos.map((producto) => (
                      <tr key={producto.id}>
                        <td><code>{producto.sku}</code></td>
                        <td>{producto.nombre}</td>
                        <td>{producto.categoria_nombre}</td>
                        <td>
                          <span className={`badge ${producto.stock_bajo ? 'bg-warning' : 'bg-success'}`}>
                            {producto.stock_actual}
                          </span>
                        </td>
                        <td>${producto.precio}</td>
                        {isAdmin() && (
                          <td>
                            <Button 
                              size="sm" 
                              variant="outline-primary"
                              onClick={() => navigate(`/productos/editar/${producto.id}`)}
                            >
                              <i className="bi bi-pencil"></i>
                            </Button>
                          </td>
                        )}
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={isAdmin() ? "6" : "5"} className="text-center text-muted py-4">
                        No hay productos registrados
                      </td>
                    </tr>
                  )}
                </tbody>
              </Table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Productos;