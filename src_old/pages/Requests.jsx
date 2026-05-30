import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Container, Row, Col, Card, Button, Modal, Form, Spinner, Badge } from 'react-bootstrap';
import { Plus, FileText, MessageCircle, Eye, CheckCircle, XCircle, RefreshCw, Clock } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';

const Requests = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [allRequests, setAllRequests] = useState([]); // Store ALL requests (unfiltered)
  const [filteredRequests, setFilteredRequests] = useState([]); // Store filtered requests for display
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'concept'
  });

  // Get status filter from URL query params
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const status = params.get('status');
    if (status && ['pending', 'under_review', 'approved', 'rejected', 'needs_revision'].includes(status)) {
      setStatusFilter(status);
    }
  }, [location.search]);

  // Fetch ALL requests when component mounts (not when filter changes)
  useEffect(() => {
    fetchAllRequests();
  }, []);

  // Apply filter whenever statusFilter changes or allRequests updates
  useEffect(() => {
    if (statusFilter === 'all') {
      setFilteredRequests(allRequests);
    } else {
      setFilteredRequests(allRequests.filter(req => req.status === statusFilter));
    }
  }, [statusFilter, allRequests]);

  const fetchAllRequests = async () => {
    try {
      setLoading(true);
      const response = await api.get('/requests');
      const requests = response.data.data || [];
      setAllRequests(requests);
      // Initial filter will be applied by the useEffect above
    } catch (error) {
      toast.error('Failed to load requests');
      setAllRequests([]);
      setFilteredRequests([]);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleFileChange = (e) => {
    setSelectedFiles(Array.from(e.target.files));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    
    try {
      const submitData = new FormData();
      submitData.append('title', formData.title);
      submitData.append('description', formData.description);
      submitData.append('type', formData.type);
      
      // Handle multiple files
      if (selectedFiles && selectedFiles.length > 0) {
        for (let i = 0; i < selectedFiles.length; i++) {
          submitData.append('attachments[]', selectedFiles[i]);
        }
      }
      
      await api.post('/requests', submitData, {
        headers: { 
          'Content-Type': 'multipart/form-data'
        }
      });
      
      toast.success('Request submitted successfully');
      setShowModal(false);
      setFormData({ title: '', description: '', type: 'concept' });
      setSelectedFiles([]);
      fetchAllRequests(); // Refresh the list
    } catch (error) {
      console.error('Submission error:', error);
      toast.error(error.response?.data?.message || 'Failed to submit request');
    } finally {
      setSubmitting(false);
    }
  };

  const handleViewRequest = (requestId) => {
    navigate(`/requests/${requestId}`);
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: { text: 'Pending Review', class: 'badge-pending' },
      under_review: { text: 'Under Review', class: 'badge-info' },
      approved: { text: 'Approved', class: 'badge-approved' },
      rejected: { text: 'Rejected', class: 'badge-rejected' },
      needs_revision: { text: 'Needs Revision', class: 'badge-warning' }
    };
    const badge = badges[status] || { text: status, class: 'badge-secondary' };
    return <span className={badge.class}>{badge.text}</span>;
  };

  const getStatusIcon = (status) => {
    const icons = {
      approved: <CheckCircle size={16} className="text-success" />,
      rejected: <XCircle size={16} className="text-danger" />,
      under_review: <Eye size={16} className="text-info" />,
      needs_revision: <RefreshCw size={16} className="text-warning" />,
      pending: <Clock size={16} className="text-secondary" />
    };
    return icons[status] || <FileText size={16} />;
  };

  const isDPO = user?.role === 'dpo';
  const isStaff = user?.role === 'staff';
  const canCreateRequest = isStaff || user?.role === 'org_admin';

  // Status filter buttons - using allRequests (unfiltered) for counts
  const statusFilters = [
    { value: 'all', label: 'All', count: allRequests.length },
    { value: 'pending', label: 'Pending', count: allRequests.filter(r => r.status === 'pending').length },
    { value: 'under_review', label: 'Under Review', count: allRequests.filter(r => r.status === 'under_review').length },
    { value: 'needs_revision', label: 'Needs Revision', count: allRequests.filter(r => r.status === 'needs_revision').length },
    { value: 'approved', label: 'Approved', count: allRequests.filter(r => r.status === 'approved').length },
    { value: 'rejected', label: 'Rejected', count: allRequests.filter(r => r.status === 'rejected').length },
  ];

  if (loading) {
    return (
      <Container className="text-center mt-5">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3">Loading requests...</p>
      </Container>
    );
  }

  return (
    <Container fluid>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="mb-2">Data Protection Requests</h2>
          <p className="text-muted">
            {isDPO 
              ? 'Review and manage incoming requests' 
              : 'Submit and track your requests'}
          </p>
        </div>
        {canCreateRequest && (
          <Button variant="primary" onClick={() => setShowModal(true)}>
            <Plus size={18} className="me-2" />
            New Request
          </Button>
        )}
      </div>

      {/* Status Filter Tabs */}
      <div className="mb-4">
        <div className="d-flex gap-2 flex-wrap">
          {statusFilters.map((filter) => (
            <Button
              key={filter.value}
              variant={statusFilter === filter.value ? 'primary' : 'outline-secondary'}
              size="sm"
              onClick={() => setStatusFilter(filter.value)}
              className="d-flex align-items-center gap-2"
            >
              {getStatusIcon(filter.value)}
              {filter.label}
              <Badge bg={statusFilter === filter.value ? 'light' : 'secondary'} text={statusFilter === filter.value ? 'dark' : 'light'}>
                {filter.count}
              </Badge>
            </Button>
          ))}
        </div>
      </div>

      {/* Requests Grid - using filteredRequests for display */}
      <Row>
        {filteredRequests.length === 0 ? (
          <Col>
            <Card className="text-center py-5">
              <Card.Body>
                <FileText size={48} className="text-muted mb-3" />
                <h5>No requests found</h5>
                <p className="text-muted">
                  {statusFilter !== 'all' 
                    ? `No ${statusFilter.replace('_', ' ')} requests available` 
                    : canCreateRequest 
                      ? 'Create your first request to get started'
                      : 'No requests have been submitted yet'}
                </p>
                {canCreateRequest && statusFilter === 'all' && (
                  <Button variant="primary" onClick={() => setShowModal(true)}>
                    Create New Request
                  </Button>
                )}
              </Card.Body>
            </Card>
          </Col>
        ) : (
          filteredRequests.map((request) => (
            <Col md={6} lg={4} key={request.id} className="mb-4">
              <Card 
                className="h-100 shadow-sm"
                style={{ cursor: 'pointer', transition: 'all 0.2s' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-5px)';
                  e.currentTarget.style.boxShadow = '0 10px 40px rgba(0,0,0,0.1)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.02)';
                }}
                onClick={() => handleViewRequest(request.id)}
              >
                <Card.Body>
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <h5 className="mb-0" style={{ flex: 1 }}>{request.title}</h5>
                    {getStatusBadge(request.status)}
                  </div>
                  <p className="text-muted small mb-3">
                    {request.description?.substring(0, 100) || 'No description'}
                    {request.description?.length > 100 ? '...' : ''}
                  </p>
                  <div className="d-flex justify-content-between align-items-center">
                    <div className="d-flex gap-3">
                      {request.attachments?.length > 0 && (
                        <small className="text-muted">
                          <FileText size={14} className="me-1" />
                          {request.attachments.length}
                        </small>
                      )}
                      {request.comments?.length > 0 && (
                        <small className="text-muted">
                          <MessageCircle size={14} className="me-1" />
                          {request.comments.length}
                        </small>
                      )}
                    </div>
                    <small className="text-muted">
                      {request.created_at ? new Date(request.created_at).toLocaleDateString() : 'Date N/A'}
                    </small>
                  </div>
                </Card.Body>
                <Card.Footer className="bg-transparent">
                  <small className="text-muted">
                    By: {request.user?.name || 'Unknown'}
                  </small>
                  {request.status === 'needs_revision' && request.revision_feedback && (
                    <small className="text-warning d-block mt-1">
                      <RefreshCw size={12} className="me-1" />
                      Revision requested
                    </small>
                  )}
                </Card.Footer>
              </Card>
            </Col>
          ))
        )}
      </Row>

      {/* New Request Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Submit New Request</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Title</Form.Label>
              <Form.Control
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                required
                placeholder="Enter request title"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Type</Form.Label>
              <Form.Select
                name="type"
                value={formData.type}
                onChange={handleInputChange}
                required
              >
                <option value="concept">Concept</option>
                <option value="product">Product</option>
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                required
                rows={4}
                placeholder="Describe your request in detail"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Attachments (Optional)</Form.Label>
              <Form.Control
                type="file"
                onChange={handleFileChange}
                accept=".pdf,.doc,.docx,.jpg,.png,.jpeg"
                multiple
              />
              <Form.Text className="text-muted">
                Max size: 10MB per file. Allowed: PDF, DOC, DOCX, JPG, PNG
              </Form.Text>
              {selectedFiles.length > 0 && (
                <div className="mt-2">
                  <small className="text-success">
                    {selectedFiles.length} file(s) selected:
                    <ul className="mb-0 mt-1">
                      {selectedFiles.map((file, index) => (
                        <li key={index}>
                          {file.name} ({(file.size / 1024).toFixed(2)} KB)
                        </li>
                      ))}
                    </ul>
                  </small>
                </div>
              )}
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Request'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
};

export default Requests;