// src/components/productos/ProductoForm.js
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { Form, Button } from 'react-bootstrap';
import { productoService, categoriaService } from '../../services/api';
import { toast } from 'react-toastify';

const ProductoForm = () => {
  const [formData, setFormData] = useState({
    sku: '',
    nombre: '',
    descripcion: '',
    categoria: '',
    precio: '',
    stock_minimo: '',
    ubicacion: '',
    fecha_caducidad: '',
    dias_alerta_caducidad: 30,
    activo: true
  });
  const [categorias, setCategorias] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { id } = useParams();

  useEffect(() => {
    cargarCategorias();
    if (id) {
      cargarProducto();
    }
  }, [id]);

  const cargarCategorias = async () => {
    try {
      const response = await categoriaService.getAll();
      setCategorias(response.data);
    } catch (error) {
      toast.error('Error al cargar categorías');
    }
  };

  const cargarProducto = async () => {
    try {
      const response = await productoService.getById(id);
      setFormData(response.data);
    } catch (error) {
      toast.error('Error al cargar producto');
    }
  };

  const handleChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData({ ...formData, [e.target.name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (id) {
        await productoService.update(id, formData);
        toast.success('Producto actualizado exitosamente');
      } else {
        await productoService.create(formData);
        toast.success('Producto creado exitosamente');
      }
      navigate('/productos');
    } catch (error) {
      toast.error('Error al guardar producto');
    }
    setLoading(false);
  };

  const handleCancel = () => {
    navigate('/productos');
  };

  return (
    <div className="container position-relative">
      <Link to="/productos" className="btn btn-link position-absolute top-0 start-0 mt-3 ms-3 text-decoration-none">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" 
             className="bi bi-arrow-left-short" viewBox="0 0 16 16">
          <path fillRule="evenodd" d="M12 8a.5.5 0 0 1-.5.5H5.707l2.147 2.146a.5.5 0 0 1-.708.708l-3-3a.5.5 0 0 1 0-.708l3-3a.5.5 0 1 1 .708.708L5.707 7.5H11.5a.5.5 0 0 1 .5.5z"/>
        </svg>
        Regresar
      </Link>

      <div className="row justify-content-center">
        <div className="col-lg-8">
          <div className="register-container">
            <h2 className="mb-5 text-center">{id ? 'Editar' : 'Agregar Nuevo'} Producto</h2>

            <Form onSubmit={handleSubmit}>
              <Form.Group className="mb-3">
                <Form.Label>SKU / Código de barras</Form.Label>
                <Form.Control
                  type="text"
                  name="sku"
                  value={formData.sku}
                  onChange={handleChange}
                  placeholder="Ej: 2584524747457"
                  required
                  disabled={id ? true : false}
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Nombre del Producto</Form.Label>
                <Form.Control
                  type="text"
                  name="nombre"
                  value={formData.nombre}
                  onChange={handleChange}
                  placeholder="Ej: Harina de trigo"
                  required
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Categoría</Form.Label>
                <Form.Select
                  name="categoria"
                  value={formData.categoria}
                  onChange={handleChange}
                  required
                >
                  <option value="">Seleccionar...</option>
                  {categorias.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.nombre}</option>
                  ))}
                </Form.Select>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Descripción / Formato</Form.Label>
                <Form.Control
                  as="textarea"
                  name="descripcion"
                  value={formData.descripcion}
                  onChange={handleChange}
                  placeholder="Ej: Bolsa de 1kg"
                  rows={3}
                />
              </Form.Group>

              <div className="row">
                <div className="col-md-6">
                  <Form.Group className="mb-3">
                    <Form.Label>Precio</Form.Label>
                    <Form.Control
                      type="number"
                      step="0.01"
                      name="precio"
                      value={formData.precio}
                      onChange={handleChange}
                      placeholder="Ej: 1500"
                      required
                    />
                  </Form.Group>
                </div>

                <div className="col-md-6">
                  <Form.Group className="mb-3">
                    <Form.Label>Stock Mínimo</Form.Label>
                    <Form.Control
                      type="number"
                      name="stock_minimo"
                      value={formData.stock_minimo}
                      onChange={handleChange}
                      placeholder="Ej: 10"
                      required
                    />
                  </Form.Group>
                </div>
              </div>

              <div className="row">
                <div className="col-md-6">
                  <Form.Group className="mb-3">
                    <Form.Label>Ubicación</Form.Label>
                    <Form.Control
                      type="text"
                      name="ubicacion"
                      value={formData.ubicacion}
                      onChange={handleChange}
                      placeholder="Ej: Pasillo 3, Estante A"
                    />
                  </Form.Group>
                </div>

                <div className="col-md-6">
                  <Form.Group className="mb-3">
                    <Form.Label>Fecha de Caducidad</Form.Label>
                    <Form.Control
                      type="date"
                      name="fecha_caducidad"
                      value={formData.fecha_caducidad}
                      onChange={handleChange}
                    />
                  </Form.Group>
                </div>
              </div>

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
                  variant="primary"
                  disabled={loading}
                >
                  {loading ? 'Guardando...' : 'Guardar Producto'}
                </Button>
              </div>
            </Form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductoForm;