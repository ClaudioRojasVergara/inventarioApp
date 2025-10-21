// src/components/productos/Inventario.js
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Table, Form, Button, InputGroup } from 'react-bootstrap';
import { productoService } from '../../services/api';
import { toast } from 'react-toastify';

const Inventario = () => {
  const [productos, setProductos] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [categoriaFiltro, setCategoriaFiltro] = useState('');
  const [filtroSeleccionado, setFiltroSeleccionado] = useState('SKU');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarProductos();
  }, []);

  const cargarProductos = async () => {
    try {
      const params = {};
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

  const formatearFecha = (fecha) => {
    if (!fecha) return 'N/A';
    return new Date(fecha).toLocaleDateString('es-CL');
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
            <h2 className="mb-4 text-center">Inventario de Productos</h2>

            {/* Filtros de búsqueda */}
            <Form onSubmit={handleBuscar}>
              <div className="row g-3 mb-4">
                <div className="col-md-6">
                  <InputGroup>
                    <Button 
                      className="btn btn-outline-secondary dropdown-toggle" 
                      type="button" 
                      data-bs-toggle="dropdown" 
                      aria-expanded="false"
                    >
                      {filtroSeleccionado}
                    </Button>
                    <ul className="dropdown-menu">
                      <li><a className="dropdown-item" href="#" onClick={() => handleFiltroChange('SKU')}>SKU</a></li>
                      <li><a className="dropdown-item" href="#" onClick={() => handleFiltroChange('Código')}>Código</a></li>
                      <li><a className="dropdown-item" href="#" onClick={() => handleFiltroChange('Nombre')}>Nombre</a></li>
                    </ul>
                    <Form.Control
                      type="text"
                      placeholder={`Buscar por ${filtroSeleccionado}...`}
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
                
                <div className="col-md-3">
                  <Button type="submit" variant="primary" className="w-100">
                    Aplicar Filtros
                  </Button>
                </div>
              </div>
            </Form>

            {/* Tabla de inventario */}
            <div className="tablaInventario">
              <Table hover bordered className="align-middle">
                <thead className="table-dark">
                  <tr>
                    <th>SKU</th>
                    <th>Nombre</th>
                    <th>Categoría</th>
                    <th>Cantidad</th>
                    <th>Fecha Ingreso</th>
                    <th>Fecha Caducidad</th>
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
                          <span className={`badge ${producto.stock_bajo ? 'bg-warning text-dark' : 'bg-success'}`}>
                            {producto.stock_actual}
                          </span>
                        </td>
                        <td>{formatearFecha(producto.creado_en)}</td>
                        <td>
                          {producto.fecha_caducidad ? (
                            <span className={producto.proximo_a_caducar ? 'text-danger fw-bold' : ''}>
                              {formatearFecha(producto.fecha_caducidad)}
                            </span>
                          ) : (
                            'N/A'
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" className="text-center text-muted py-4">
                        No hay productos en el inventario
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

export default Inventario;