import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form } from 'react-bootstrap';
import { categoriaService } from '../../services/api';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';

const Categorias = () => {
  const [categorias, setCategorias] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ nombre: '', descripcion: '', activo: true });
  const [editId, setEditId] = useState(null);
  const { isAdmin } = useAuth();

  useEffect(() => {
    cargarCategorias();
  }, []);

  const cargarCategorias = async () => {
    try {
      const response = await categoriaService.getAll();
      setCategorias(response.data);
    } catch (error) {
      toast.error('Error al cargar categorías');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await categoriaService.update(editId, formData);
        toast.success('Categoría actualizada');
      } else {
        await categoriaService.create(formData);
        toast.success('Categoría creada');
      }
      setShowModal(false);
      setFormData({ nombre: '', descripcion: '', activo: true });
      setEditId(null);
      cargarCategorias();
    } catch (error) {
      toast.error('Error al guardar categoría');
    }
  };

  const handleEdit = (categoria) => {
    setFormData(categoria);
    setEditId(categoria.id);
    setShowModal(true);
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2><i className="bi bi-tags me-2"></i>Categorías</h2>
        {isAdmin() && (
          <Button onClick={() => setShowModal(true)}>
            <i className="bi bi-plus-circle me-2"></i>Nueva Categoría
          </Button>
        )}
      </div>

      <Table striped bordered hover>
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Descripción</th>
            <th>Productos</th>
            <th>Estado</th>
            {isAdmin() && <th>Acciones</th>}
          </tr>
        </thead>
        <tbody>
          {categorias.map((cat) => (
            <tr key={cat.id}>
              <td>{cat.nombre}</td>
              <td>{cat.descripcion}</td>
              <td>{cat.productos_count}</td>
              <td>{cat.activo ? 'Activo' : 'Inactivo'}</td>
              {isAdmin() && (
                <td>
                  <Button size="sm" variant="outline-primary" onClick={() => handleEdit(cat)}>
                    <i className="bi bi-pencil"></i>
                  </Button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </Table>

      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>{editId ? 'Editar' : 'Nueva'} Categoría</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Nombre</Form.Label>
              <Form.Control
                type="text"
                value={formData.nombre}
                onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Descripción</Form.Label>
              <Form.Control
                as="textarea"
                value={formData.descripcion}
                onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
              />
            </Form.Group>
            <Form.Check
              type="checkbox"
              label="Activo"
              checked={formData.activo}
              onChange={(e) => setFormData({ ...formData, activo: e.target.checked })}
            />
            <Button type="submit" className="mt-3">Guardar</Button>
          </Form>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default Categorias;