import React, { useState } from 'react';
import { Container, Card, Form, Button, Alert, Row, Col } from 'react-bootstrap';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import { UserCircle, Mail, Lock, Save } from 'lucide-react';

const Profile = () => {
  const { user, refreshUser } = useAuth();
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    current_password: '',
    new_password: '',
    new_password_confirmation: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    // Check if passwords match when changing password
    if (formData.new_password && formData.new_password !== formData.new_password_confirmation) {
      toast.error('New passwords do not match');
      setLoading(false);
      return;
    }

    try {
      // Only send password fields if they are filled
      const updateData = {
        name: formData.name,
        email: formData.email,
      };

      if (formData.new_password) {
        updateData.current_password = formData.current_password;
        updateData.password = formData.new_password;
        updateData.password_confirmation = formData.new_password_confirmation;
      }

      await api.put('/profile', updateData);
      
      // Refresh user data
      await refreshUser();
      
      toast.success('Profile updated successfully');
      setFormData({
        ...formData,
        current_password: '',
        new_password: '',
        new_password_confirmation: ''
      });
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Failed to update profile';
      toast.error(errorMsg);
      setMessage({ type: 'danger', text: errorMsg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container fluid className="py-4">
      <Row className="justify-content-center">
        <Col md={8}>
          <Card className="shadow-sm border-0 rounded-4">
            <Card.Header className="bg-white border-0 pt-4 pb-0">
              <div className="d-flex align-items-center gap-3">
                <div className="bg-primary bg-opacity-10 p-3 rounded-circle">
                  <UserCircle size={40} className="text-primary" />
                </div>
                <div>
                  <h4 className="mb-0">Profile Settings</h4>
                  <p className="text-muted mb-0">Manage your account information</p>
                </div>
              </div>
            </Card.Header>
            <Card.Body className="p-4">
              {message && (
                <Alert variant={message.type} onClose={() => setMessage(null)} dismissible>
                  {message.text}
                </Alert>
              )}
              
              <Form onSubmit={handleSubmit}>
                <h5 className="mb-3">Personal Information</h5>
                
                <Form.Group className="mb-3">
                  <Form.Label>Full Name</Form.Label>
                  <div className="position-relative">
                    <div className="position-absolute top-50 start-0 translate-middle-y ms-3">
                      <UserCircle size={18} className="text-muted" />
                    </div>
                    <Form.Control
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      className="ps-5 py-2"
                      placeholder="Enter your full name"
                    />
                  </div>
                </Form.Group>

                <Form.Group className="mb-4">
                  <Form.Label>Email Address</Form.Label>
                  <div className="position-relative">
                    <div className="position-absolute top-50 start-0 translate-middle-y ms-3">
                      <Mail size={18} className="text-muted" />
                    </div>
                    <Form.Control
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className="ps-5 py-2"
                      placeholder="Enter your email"
                    />
                  </div>
                </Form.Group>

                <hr className="my-4" />

                <h5 className="mb-3">Change Password</h5>
                <Alert variant="info" className="mb-3">
                  <small>Leave password fields empty to keep your current password</small>
                </Alert>

                <Form.Group className="mb-3">
                  <Form.Label>Current Password</Form.Label>
                  <div className="position-relative">
                    <div className="position-absolute top-50 start-0 translate-middle-y ms-3">
                      <Lock size={18} className="text-muted" />
                    </div>
                    <Form.Control
                      type="password"
                      name="current_password"
                      value={formData.current_password}
                      onChange={handleChange}
                      className="ps-5 py-2"
                      placeholder="Enter current password to change password"
                    />
                  </div>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>New Password</Form.Label>
                  <div className="position-relative">
                    <div className="position-absolute top-50 start-0 translate-middle-y ms-3">
                      <Lock size={18} className="text-muted" />
                    </div>
                    <Form.Control
                      type="password"
                      name="new_password"
                      value={formData.new_password}
                      onChange={handleChange}
                      className="ps-5 py-2"
                      placeholder="Enter new password"
                    />
                  </div>
                </Form.Group>

                <Form.Group className="mb-4">
                  <Form.Label>Confirm New Password</Form.Label>
                  <div className="position-relative">
                    <div className="position-absolute top-50 start-0 translate-middle-y ms-3">
                      <Lock size={18} className="text-muted" />
                    </div>
                    <Form.Control
                      type="password"
                      name="new_password_confirmation"
                      value={formData.new_password_confirmation}
                      onChange={handleChange}
                      className="ps-5 py-2"
                      placeholder="Confirm new password"
                    />
                  </div>
                </Form.Group>

                <div className="d-flex justify-content-end gap-2 mt-4">
                  <Button
                    variant="secondary"
                    onClick={() => window.history.back()}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    disabled={loading}
                    className="px-4"
                  >
                    <Save size={16} className="me-2" />
                    {loading ? 'Saving...' : 'Save Changes'}
                  </Button>
                </div>
              </Form>
            </Card.Body>
          </Card>

          {/* Account Info Card */}
          <Card className="mt-4 shadow-sm border-0 rounded-4">
            <Card.Body className="p-4">
              <h6 className="mb-3">Account Information</h6>
              <div className="row">
                <div className="col-md-6 mb-2">
                  <small className="text-muted d-block">Role</small>
                  <strong>{user?.role?.replace('_', ' ').toUpperCase()}</strong>
                </div>
                <div className="col-md-6 mb-2">
                  <small className="text-muted d-block">Member Since</small>
                  <strong>{user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}</strong>
                </div>
                {user?.organisation && (
                  <div className="col-md-12 mt-2">
                    <small className="text-muted d-block">Organisation</small>
                    <strong>{user?.organisation?.name}</strong>
                  </div>
                )}
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Profile;