// src/components/categorias/Categorias.js - SIMPLIFICADO
import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Alert } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { categoriaService } from '../../services/api';
import { toast } from 'react-toastify';

const Categorias = () => {
  const [categorias, setCategorias] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ nombre: '', descripcion: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarCategorias();
  }, []);

  const cargarCategorias = async () => {
    try {
      const response = await categoriaService.getAll();
      setCategorias(response.data);
      setLoading(false);
    } catch (error) {
      toast.error('Error al cargar categorías');
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await categoriaService.create(formData);
      toast.success('Categoría creada exitosamente');
      setShowModal(false);
      setFormData({ nombre: '', descripcion: '' });
      cargarCategorias();
    } catch (error) {
      toast.error('Error al crear categoría');
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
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
        <div className="col-lg-10">
          <div className="busqueda-container">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h2>
                <i className="bi bi-tags me-2"></i>
                Gestión de Categorías
              </h2>
              <Button variant="success" onClick={() => setShowModal(true)}>
                <i className="bi bi-plus-circle me-2"></i>
                Nueva Categoría
              </Button>
            </div>

            <Alert variant="info">
              <i className="bi bi-info-circle me-2"></i>
              <strong>Administrador:</strong> Las categorías permiten organizar los productos del inventario.
            </Alert>

            <Table striped bordered hover>
              <thead className="table-dark">
                <tr>
                  <th>Nombre</th>
                  <th>Descripción</th>
                  <th className="text-center">Productos</th>
                  <th className="text-center">Estado</th>
                </tr>
              </thead>
              <tbody>
                {categorias.length > 0 ? (
                  categorias.map((cat) => (
                    <tr key={cat.id}>
                      <td><strong>{cat.nombre}</strong></td>
                      <td>{cat.descripcion || '-'}</td>
                      <td className="text-center">
                        <span className="badge bg-primary">{cat.productos_count || 0}</span>
                      </td>
                      <td className="text-center">
                        <span className={`badge ${cat.activo ? 'bg-success' : 'bg-secondary'}`}>
                          {cat.activo ? 'Activa' : 'Inactiva'}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="text-center text-muted py-4">
                      No hay categorías registradas
                    </td>
                  </tr>
                )}
              </tbody>
            </Table>
          </div>
        </div>
      </div>

      {/* Modal para crear categoría */}
      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="bi bi-plus-circle me-2"></i>
            Nueva Categoría
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Nombre *</Form.Label>
              <Form.Control
                type="text"
                name="nombre"
                value={formData.nombre}
                onChange={handleChange}
                placeholder="Ej: Harinas y Cereales"
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Descripción</Form.Label>
              <Form.Control
                as="textarea"
                name="descripcion"
                value={formData.descripcion}
                onChange={handleChange}
                placeholder="Ej: Harinas, avenas y cereales para panificación"
                rows={3}
              />
            </Form.Group>

            <div className="d-flex gap-2 justify-content-end">
              <Button variant="secondary" onClick={() => setShowModal(false)}>
                Cancelar
              </Button>
              <Button type="submit" variant="success">
                <i className="bi bi-save me-2"></i>
                Crear Categoría
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default Categorias;