import React, { useState, useEffect } from 'react';
import { Container, Card, Table, Button, Modal, Form, Spinner, Badge, Row, Col } from 'react-bootstrap';
import { Building2, Plus, Edit, Trash2, Eye, Save, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';

const Organisations = () => {
  const { user } = useAuth();
  const [organisations, setOrganisations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [selectedOrg, setSelectedOrg] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    registration_number: '',
    industry: '',
    email: '',
    phone: '',
    address: '',
    is_active: true
  });

  useEffect(() => {
    fetchOrganisations();
  }, []);

  const fetchOrganisations = async () => {
    try {
      setLoading(true);
      const response = await api.get('/organisations');
      setOrganisations(response.data.data || []);
    } catch (error) {
      toast.error('Failed to load organisations');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    
    try {
      await api.post('/organisations', formData);
      toast.success('Organisation created successfully');
      setShowModal(false);
      setFormData({
        name: '',
        registration_number: '',
        industry: '',
        email: '',
        phone: '',
        address: '',
        is_active: true
      });
      fetchOrganisations();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create organisation');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    
    try {
      await api.put(`/organisations/${selectedOrg.id}`, formData);
      toast.success('Organisation updated successfully');
      setShowEditModal(false);
      setSelectedOrg(null);
      fetchOrganisations();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update organisation');
    } finally {
      setSubmitting(false);
    }
  };

  const openEditModal = (org) => {
    setSelectedOrg(org);
    setFormData({
      name: org.name,
      registration_number: org.registration_number,
      industry: org.industry,
      email: org.email,
      phone: org.phone,
      address: org.address,
      is_active: org.is_active
    });
    setShowEditModal(true);
  };

  const handleToggleStatus = async (org) => {
    try {
      await api.patch(`/organisations/${org.id}/toggle-status`);
      toast.success(`Organisation ${org.is_active ? 'deactivated' : 'activated'} successfully`);
      fetchOrganisations();
    } catch (error) {
      toast.error('Failed to update organisation status');
    }
  };

  const handleDelete = async (org) => {
    if (window.confirm(`Are you sure you want to delete ${org.name}? This will also delete all associated users and requests.`)) {
      try {
        await api.delete(`/organisations/${org.id}`);
        toast.success('Organisation deleted successfully');
        fetchOrganisations();
      } catch (error) {
        toast.error('Failed to delete organisation');
      }
    }
  };

  if (loading) {
    return (
      <Container className="text-center mt-5">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3">Loading organisations...</p>
      </Container>
    );
  }

  return (
    <Container fluid>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="mb-2">Organisations</h2>
          <p className="text-muted">Manage registered organisations</p>
        </div>
        {user?.role === 'super_admin' && (
          <Button variant="primary" onClick={() => setShowModal(true)}>
            <Plus size={18} className="me-2" />
            Add Organisation
          </Button>
        )}
      </div>

      <Card className="shadow-sm">
        <Card.Body>
          <Table responsive hover>
            <thead>
              <tr>
                <th>Name</th>
                <th>Registration #</th>
                <th>Industry</th>
                <th>Contact</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {organisations.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-4">
                    No organisations found
                  </td>
                </tr>
              ) : (
                organisations.map((org) => (
                  <tr key={org.id}>
                    <td>
                      <div className="d-flex align-items-center">
                        <Building2 size={18} className="me-2 text-primary" />
                        <strong>{org.name}</strong>
                      </div>
                    </td>
                    <td>{org.registration_number}</td>
                    <td>{org.industry}</td>
                    <td>
                      <div>{org.email}</div>
                      <small className="text-muted">{org.phone}</small>
                    </td>
                    <td>
                      <Badge bg={org.is_active ? 'success' : 'danger'}>
                        {org.is_active ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    <td>
                      <Button 
                        variant="link" 
                        size="sm" 
                        className="text-primary p-0 me-2"
                        onClick={() => openEditModal(org)}
                        title="Edit Organisation"
                      >
                        <Edit size={16} />
                      </Button>
                      <Button 
                        variant="link" 
                        size="sm" 
                        className="text-warning p-0 me-2"
                        onClick={() => handleToggleStatus(org)}
                        title={org.is_active ? 'Deactivate' : 'Activate'}
                      >
                        <Eye size={16} />
                      </Button>
                      <Button 
                        variant="link" 
                        size="sm" 
                        className="text-danger p-0"
                        onClick={() => handleDelete(org)}
                        title="Delete Organisation"
                      >
                        <Trash2 size={16} />
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </Table>
        </Card.Body>
      </Card>

      {/* Add Organisation Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Register New Organisation</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Organisation Name</Form.Label>
                  <Form.Control
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Registration Number</Form.Label>
                  <Form.Control
                    type="text"
                    name="registration_number"
                    value={formData.registration_number}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Industry</Form.Label>
              <Form.Control
                type="text"
                name="industry"
                value={formData.industry}
                onChange={handleInputChange}
                required
              />
            </Form.Group>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Email</Form.Label>
                  <Form.Control
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Phone</Form.Label>
                  <Form.Control
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Address</Form.Label>
              <Form.Control
                as="textarea"
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                rows={3}
                required
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={submitting}>
              {submitting ? 'Creating...' : 'Create Organisation'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Edit Organisation Modal */}
      <Modal show={showEditModal} onHide={() => setShowEditModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Edit Organisation</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleEdit}>
          <Modal.Body>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Organisation Name</Form.Label>
                  <Form.Control
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Registration Number</Form.Label>
                  <Form.Control
                    type="text"
                    name="registration_number"
                    value={formData.registration_number}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Industry</Form.Label>
              <Form.Control
                type="text"
                name="industry"
                value={formData.industry}
                onChange={handleInputChange}
                required
              />
            </Form.Group>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Email</Form.Label>
                  <Form.Control
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Phone</Form.Label>
                  <Form.Control
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Address</Form.Label>
              <Form.Control
                as="textarea"
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                rows={3}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Check
                type="checkbox"
                name="is_active"
                label="Active"
                checked={formData.is_active}
                onChange={handleInputChange}
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowEditModal(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={submitting}>
              {submitting ? 'Saving...' : 'Save Changes'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
};

export default Organisations;