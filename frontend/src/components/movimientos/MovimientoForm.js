// src/components/movimientos/MovimientoForm.js
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Form, Button, Alert } from 'react-bootstrap';
import { movimientoService, productoService } from '../../services/api';
import { toast } from 'react-toastify';

const MovimientoForm = () => {
  const location = useLocation();
  const tipoInicial = location.state?.tipoInicial || 'INGRESO';
  
  const [formData, setFormData] = useState({
    producto: '',
    tipo: tipoInicial,
    cantidad: '',
    motivo: '',
    observaciones: ''
  });
  const [productos, setProductos] = useState([]);
  const [productoSeleccionado, setProductoSeleccionado] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    cargarProductos();
  }, []);

  const cargarProductos = async () => {
    try {
      const response = await productoService.getAll({ activo: true });
      setProductos(response.data);
    } catch (error) {
      toast.error('Error al cargar productos');
    }
  };

  const handleProductoChange = (e) => {
    const productoId = e.target.value;
    setFormData({ ...formData, producto: productoId });
    
    const producto = productos.find(p => p.id === parseInt(productoId));
    setProductoSeleccionado(producto);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (parseInt(formData.cantidad) <= 0) {
      toast.error('La cantidad debe ser mayor a 0');
      return;
    }

    if (formData.tipo === 'EGRESO' && productoSeleccionado) {
      if (parseInt(formData.cantidad) > productoSeleccionado.stock_actual) {
        toast.error(`Stock insuficiente. Disponible: ${productoSeleccionado.stock_actual}`);
        return;
      }
    }

    setLoading(true);

    try {
      await movimientoService.create(formData);
      toast.success(`${formData.tipo === 'INGRESO' ? 'Ingreso' : 'Egreso'} registrado exitosamente`);
      navigate('/movimientos');
    } catch (error) {
      const errorMsg = error.response?.data?.cantidad?.[0] || 'Error al registrar movimiento';
      toast.error(errorMsg);
    }

    setLoading(false);
  };

  const handleCancel = () => {
    navigate('/dashboard');
  };

  const isIngreso = formData.tipo === 'INGRESO';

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
        <div className="col-lg-8">
          <div className="register-container">
            <h2 className="mb-4 text-center">
              Registrar {isIngreso ? 'Ingreso' : 'Egreso'} de Producto
            </h2>

            <Form onSubmit={handleSubmit}>
              {/* Tipo de movimiento */}
              <Form.Group className="mb-3">
                <Form.Label>Tipo de Movimiento</Form.Label>
                <Form.Select
                  name="tipo"
                  value={formData.tipo}
                  onChange={handleChange}
                  required
                >
                  <option value="INGRESO">Ingreso (Añadir stock)</option>
                  <option value="EGRESO">Egreso (Retirar stock)</option>
                </Form.Select>
              </Form.Group>

              {/* Selección de producto */}
              <Form.Group className="mb-3">
                <Form.Label>Producto (SKU)</Form.Label>
                <Form.Select
                  name="producto"
                  value={formData.producto}
                  onChange={handleProductoChange}
                  required
                >
                  <option value="">Seleccionar producto...</option>
                  {productos.map((producto) => (
                    <option key={producto.id} value={producto.id}>
                      {producto.sku} - {producto.nombre} (Stock: {producto.stock_actual})
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>

              {/* Información del producto seleccionado */}
              {productoSeleccionado && (
                <Alert variant="info" className="mb-3">
                  <strong>Producto seleccionado:</strong> {productoSeleccionado.nombre}<br/>
                  <strong>Stock actual:</strong> {productoSeleccionado.stock_actual} unidades<br/>
                  <strong>Stock mínimo:</strong> {productoSeleccionado.stock_minimo} unidades
                  {productoSeleccionado.stock_bajo && (
                    <div className="mt-2">
                      <span className="badge bg-warning">⚠️ Stock bajo</span>
                    </div>
                  )}
                </Alert>
              )}

              {/* Cantidad */}
              <Form.Group className="mb-3">
                <Form.Label>Cantidad a {isIngreso ? 'Ingresar' : 'Egresar'}</Form.Label>
                <Form.Control
                  type="number"
                  name="cantidad"
                  value={formData.cantidad}
                  onChange={handleChange}
                  placeholder="Ej: 5"
                  min="1"
                  required
                />
              </Form.Group>

              {/* Motivo */}
              <Form.Group className="mb-3">
                <Form.Label>Motivo (opcional)</Form.Label>
                <Form.Control
                  type="text"
                  name="motivo"
                  value={formData.motivo}
                  onChange={handleChange}
                  placeholder={isIngreso ? "Ej: Compra a proveedor" : "Ej: Venta al cliente"}
                />
              </Form.Group>

              {/* Observaciones */}
              <Form.Group className="mb-3">
                <Form.Label>Observaciones (opcional)</Form.Label>
                <Form.Control
                  as="textarea"
                  name="observaciones"
                  value={formData.observaciones}
                  onChange={handleChange}
                  placeholder="Información adicional..."
                  rows={3}
                />
              </Form.Group>

              {/* Validación para egresos */}
              {formData.tipo === 'EGRESO' && productoSeleccionado && formData.cantidad && 
               parseInt(formData.cantidad) > productoSeleccionado.stock_actual && (
                <Alert variant="danger">
                  <strong>Error:</strong> La cantidad ingresada ({formData.cantidad}) supera el stock disponible ({productoSeleccionado.stock_actual})
                </Alert>
              )}

              {/* Botones */}
              <div className="d-grid gap-2 d-md-flex justify-content-md-end mt-4">
                <Button 
                  type="button" 
                  variant="secondary" 
                  className="me-md-2"
                  onClick={handleCancel}
                  disabled={loading}
                >
                  Cancelar
                </Button>
                <Button 
                  type="submit" 
                  variant={isIngreso ? 'primary' : 'danger'}
                  disabled={loading || !formData.producto || !formData.cantidad}
                >
                  {loading ? 'Registrando...' : `Registrar ${isIngreso ? 'Ingreso' : 'Egreso'}`}
                </Button>
              </div>
            </Form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MovimientoForm;