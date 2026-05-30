import React, { useState, useEffect, useCallback } from 'react';
import { Container, Card, Table, Button, Modal, Form, Spinner, Badge, Row, Col, Alert } from 'react-bootstrap';
import { UserPlus, Edit, Trash2, Shield, Building2, Users as UsersIcon } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';

const Users = () => {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [organisations, setOrganisations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [filters, setFilters] = useState({
    role: 'all',
    organisation_id: 'all',
    search: ''
  });
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'staff',
    organisation_id: ''
  });

  // Check if current user is Super Admin
  const isSuperAdmin = user?.role === 'super_admin';
  const isOrgAdmin = user?.role === 'org_admin';

  const fetchOrganisations = useCallback(async () => {
    try {
      const response = await api.get('/organisations-list');
      setOrganisations(response.data || []);
    } catch (error) {
      console.error('Failed to load organisations');
    }
  }, []);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      let response;
      
      if (isSuperAdmin) {
        // Super admin sees all users with filters
        const params = new URLSearchParams();
        if (filters.role !== 'all') params.append('role', filters.role);
        if (filters.organisation_id !== 'all') params.append('organisation_id', filters.organisation_id);
        if (filters.search) params.append('search', filters.search);
        
        response = await api.get(`/all-users?${params.toString()}`);
        setUsers(response.data.data || []);
      } else if (isOrgAdmin) {
        // Org admin only sees their staff and DPO
        response = await api.get('/organisation/users');
        setUsers(response.data || []);
      }
    } catch (error) {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  }, [isSuperAdmin, isOrgAdmin, filters]);

  useEffect(() => {
    fetchUsers();
    if (isSuperAdmin) {
      fetchOrganisations();
    }
  }, [fetchUsers, isSuperAdmin, fetchOrganisations]);

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    
    try {
      let endpoint = '';
      let payload = { ...formData };
      
      if (formData.role === 'super_admin') {
        endpoint = '/super-admin/users';
        delete payload.organisation_id;
      } else if (formData.role === 'org_admin') {
        endpoint = '/org-admin/users';
      } else if (formData.role === 'staff') {
        endpoint = '/organisation/staff';
        delete payload.organisation_id;
      } else if (formData.role === 'dpo') {
        endpoint = '/organisation/dpo';
        delete payload.organisation_id;
      }
      
      await api.post(endpoint, payload);
      toast.success(`${formData.role.replace('_', ' ').toUpperCase()} added successfully`);
      setShowModal(false);
      setFormData({ name: '', email: '', password: '', role: 'staff', organisation_id: '' });
      fetchUsers();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add user');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    
    try {
      const payload = {
        name: formData.name,
        email: formData.email,
      };
      
      if (formData.password) {
        payload.password = formData.password;
      }
      
      if (selectedUser?.role === 'org_admin') {
        payload.organisation_id = formData.organisation_id;
      }
      
      await api.put(`/admin-users/${selectedUser.id}`, payload);
      toast.success('User updated successfully');
      setShowEditModal(false);
      fetchUsers();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update user');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (userId, userRole, userName) => {
    if (window.confirm(`Are you sure you want to delete ${userName}?`)) {
      try {
        await api.delete(`/users/${userId}`);
        toast.success('User deleted successfully');
        fetchUsers();
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to delete user');
      }
    }
  };

  const openEditModal = (user) => {
    setSelectedUser(user);
    setFormData({
      name: user.name,
      email: user.email,
      password: '',
      organisation_id: user.organisation_id || '',
      role: user.role
    });
    setShowEditModal(true);
  };

  const getRoleBadge = (role) => {
    const variants = {
      super_admin: { bg: 'danger', icon: Shield, text: 'Super Admin' },
      org_admin: { bg: 'primary', icon: Building2, text: 'Org Admin' },
      dpo: { bg: 'info', icon: Shield, text: 'DPO' },
      staff: { bg: 'secondary', icon: UsersIcon, text: 'Staff' }
    };
    const config = variants[role];
    return (
      <Badge bg={config.bg} className="d-inline-flex align-items-center gap-1">
        <config.icon size={12} />
        <span>{config.text}</span>
      </Badge>
    );
  };

  if (loading) {
    return (
      <Container className="text-center mt-5">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3">Loading users...</p>
      </Container>
    );
  }

  return (
    <Container fluid>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="mb-2">User Management</h2>
          <p className="text-muted">
            {isSuperAdmin 
              ? 'Manage all users across organisations' 
              : 'Manage staff and DPO for your organisation'}
          </p>
        </div>
        <Button variant="primary" onClick={() => setShowModal(true)}>
          <UserPlus size={18} className="me-2" />
          Add User
        </Button>
      </div>

      {/* Filters for Super Admin */}
      {isSuperAdmin && (
        <Card className="mb-4 shadow-sm">
          <Card.Body>
            <Row className="g-3">
              <Col md={4}>
                <Form.Control
                  placeholder="Search by name or email..."
                  value={filters.search}
                  onChange={(e) => setFilters({...filters, search: e.target.value})}
                />
              </Col>
              <Col md={3}>
                <Form.Select
                  value={filters.role}
                  onChange={(e) => setFilters({...filters, role: e.target.value})}
                >
                  <option value="all">All Roles</option>
                  <option value="super_admin">Super Admin</option>
                  <option value="org_admin">Org Admin</option>
                  <option value="dpo">DPO</option>
                  <option value="staff">Staff</option>
                </Form.Select>
              </Col>
              <Col md={3}>
                <Form.Select
                  value={filters.organisation_id}
                  onChange={(e) => setFilters({...filters, organisation_id: e.target.value})}
                >
                  <option value="all">All Organisations</option>
                  {organisations.map(org => (
                    <option key={org.id} value={org.id}>{org.name}</option>
                  ))}
                </Form.Select>
              </Col>
              <Col md={2}>
                <Button 
                  variant="outline-secondary" 
                  onClick={() => setFilters({ role: 'all', organisation_id: 'all', search: '' })}
                  className="w-100"
                >
                  Clear Filters
                </Button>
              </Col>
            </Row>
          </Card.Body>
        </Card>
      )}

      {/* Users Table */}
      <Card className="shadow-sm">
        <Card.Body>
          <Table responsive hover>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                {isSuperAdmin && <th>Organisation</th>}
                <th>Status</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr>
                  <td colSpan={isSuperAdmin ? 7 : 6} className="text-center py-4">
                    No users found
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id}>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td>{getRoleBadge(u.role)}</td>
                    {isSuperAdmin && (
                      <td>{u.organisation?.name || '—'}</td>
                    )}
                    <td>
                      <Badge bg={u.email_verified_at ? 'success' : 'warning'}>
                        {u.email_verified_at ? 'Verified' : 'Pending'}
                      </Badge>
                    </td>
                    <td>{new Date(u.created_at).toLocaleDateString()}</td>
                    <td>
                      {/* Super Admin can edit admins only */}
                      {isSuperAdmin && (u.role === 'super_admin' || u.role === 'org_admin') && (
                        <>
                          <Button 
                            variant="link" 
                            size="sm" 
                            className="text-primary p-0 me-2"
                            onClick={() => openEditModal(u)}
                          >
                            <Edit size={16} />
                          </Button>
                          <Button 
                            variant="link" 
                            size="sm" 
                            className="text-danger p-0"
                            onClick={() => handleDelete(u.id, u.role, u.name)}
                          >
                            <Trash2 size={16} />
                          </Button>
                        </>
                      )}
                      
                      {/* Org Admin can delete staff only */}
                      {isOrgAdmin && u.role === 'staff' && (
                        <Button 
                          variant="link" 
                          size="sm" 
                          className="text-danger p-0"
                          onClick={() => handleDelete(u.id, u.role, u.name)}
                        >
                          <Trash2 size={16} />
                        </Button>
                      )}
                      
                      {/* Super Admin deleting non-admin users */}
                      {isSuperAdmin && u.role !== 'super_admin' && u.role !== 'org_admin' && (
                        <Button 
                          variant="link" 
                          size="sm" 
                          className="text-danger p-0"
                          onClick={() => handleDelete(u.id, u.role, u.name)}
                        >
                          <Trash2 size={16} />
                        </Button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </Table>
        </Card.Body>
      </Card>

      {/* Add User Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Add New User</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Full Name</Form.Label>
              <Form.Control
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                required
              />
            </Form.Group>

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

            <Form.Group className="mb-3">
              <Form.Label>Password</Form.Label>
              <Form.Control
                type="password"
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Role</Form.Label>
              <Form.Select
                name="role"
                value={formData.role}
                onChange={handleInputChange}
                required
              >
                {isSuperAdmin && (
                  <>
                    <option value="super_admin">Super Admin</option>
                    <option value="org_admin">Organisation Admin</option>
                  </>
                )}
                {(isSuperAdmin || isOrgAdmin) && (
                  <>
                    <option value="staff">Staff</option>
                    <option value="dpo">Data Protection Officer (DPO)</option>
                  </>
                )}
              </Form.Select>
            </Form.Group>

            {/* Show organisation dropdown only for Org Admin role when Super Admin is adding */}
            {isSuperAdmin && formData.role === 'org_admin' && (
              <Form.Group className="mb-3">
                <Form.Label>Organisation</Form.Label>
                <Form.Select
                  name="organisation_id"
                  value={formData.organisation_id}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">Select Organisation</option>
                  {organisations.map(org => (
                    <option key={org.id} value={org.id}>{org.name}</option>
                  ))}
                </Form.Select>
              </Form.Group>
            )}

            {/* Warning for DPO creation */}
            {formData.role === 'dpo' && (
              <Alert variant="info">
                <small>Note: Only one DPO can be assigned per organisation.</small>
              </Alert>
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={submitting}>
              {submitting ? 'Adding...' : 'Add User'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Edit User Modal (Super Admin only) */}
      {isSuperAdmin && (
        <Modal show={showEditModal} onHide={() => setShowEditModal(false)} size="lg">
          <Modal.Header closeButton>
            <Modal.Title>Edit User</Modal.Title>
          </Modal.Header>
          <Form onSubmit={handleEdit}>
            <Modal.Body>
              <Form.Group className="mb-3">
                <Form.Label>Full Name</Form.Label>
                <Form.Control
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                />
              </Form.Group>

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

              <Form.Group className="mb-3">
                <Form.Label>Password (leave blank to keep current)</Form.Label>
                <Form.Control
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="Enter new password to change"
                />
              </Form.Group>

              {selectedUser?.role === 'org_admin' && (
                <Form.Group className="mb-3">
                  <Form.Label>Organisation</Form.Label>
                  <Form.Select
                    name="organisation_id"
                    value={formData.organisation_id}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select Organisation</option>
                    {organisations.map(org => (
                      <option key={org.id} value={org.id}>{org.name}</option>
                    ))}
                  </Form.Select>
                </Form.Group>
              )}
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
      )}
    </Container>
  );
};

export default Users;