import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Card, Button, Modal, Form, Alert, Spinner, Badge } from 'react-bootstrap';
import { ArrowLeft, CheckCircle, XCircle, MessageCircle, Download, RefreshCw } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import CommentSection from '../components/comments/CommentSection';
import api from '../services/api';
import toast from 'react-hot-toast';
import { Edit } from 'lucide-react';

const RequestDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [showRevisionModal, setShowRevisionModal] = useState(false);
  const [comment, setComment] = useState('');
  const [rejectReason, setRejectReason] = useState('');
  const [revisionFeedback, setRevisionFeedback] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [comments, setComments] = useState([]);

  const isDPO = user?.role === 'dpo';
  const canAct = isDPO && request?.status !== 'approved' && request?.status !== 'rejected';

  const getFileUrl = (path) => {
    // Use the Laravel backend URL for files
    const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:8000/api/v1';
    // Remove /api/v1 from baseUrl to get the base Laravel URL
    const laravelBaseUrl = baseUrl.replace('/api/v1', '');
    return `${laravelBaseUrl}/storage/${path}`;
  };

  const handleDownload = async (attachmentId, fileName) => {
    try {
      const response = await api.get(`/attachments/download/${attachmentId}`, {
        responseType: 'blob'
      });

      // Create a blob URL and trigger download
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Download error:', error);
      toast.error('Failed to download file');
    }
  };

  const fetchRequest = useCallback(async () => {
    if (!id) {
      console.error('No request ID provided');
      setError('Invalid request ID');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      console.log('Fetching request:', id);

      const response = await api.get(`/requests/${id}`);
      console.log('Request data received:', response.data);

      if (!response.data) {
        throw new Error('No data received');
      }

      setRequest(response.data);
    } catch (error) {
      console.error('Error fetching request:', error);
      console.error('Error response:', error.response);

      const errorMsg = error.response?.data?.message || 'Failed to load request';
      setError(errorMsg);
      toast.error(errorMsg);

      // Navigate back after 3 seconds if error
      setTimeout(() => {
        navigate('/requests');
      }, 3000);
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  const fetchComments = useCallback(async () => {
    if (!id) return;

    try {
      const response = await api.get(`/requests/${id}/comments`);
      setComments(response.data || []);
    } catch (error) {
      console.error('Failed to load comments:', error);
    }
  }, [id]);

  useEffect(() => {
    if (id) {
      fetchRequest();
      fetchComments();
    }
  }, [id, fetchRequest, fetchComments]);

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;

    setSubmitting(true);
    try {
      await api.post(`/requests/${id}/comments`, { content: comment });
      toast.success('Comment added');
      setComment('');
      fetchComments();
    } catch (error) {
      toast.error('Failed to add comment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleApprove = async () => {
    if (window.confirm('Are you sure you want to approve this request?')) {
      setSubmitting(true);
      try {
        await api.patch(`/requests/${id}/approve`);
        toast.success('Request approved successfully');
        fetchRequest();
      } catch (error) {
        toast.error('Failed to approve request');
      } finally {
        setSubmitting(false);
      }
    }
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) {
      toast.error('Please provide a reason for rejection');
      return;
    }

    setSubmitting(true);
    try {
      await api.patch(`/requests/${id}/reject`, { reason: rejectReason });
      toast.success('Request rejected');
      setShowRejectModal(false);
      setRejectReason('');
      fetchRequest();
    } catch (error) {
      toast.error('Failed to reject request');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRequestRevision = async () => {
    if (!revisionFeedback.trim()) {
      toast.error('Please provide feedback for revision');
      return;
    }

    setSubmitting(true);
    try {
      await api.patch(`/requests/${id}/request-revision`, { feedback: revisionFeedback });
      toast.success('Revision requested');
      setShowRevisionModal(false);
      setRevisionFeedback('');
      fetchRequest();
    } catch (error) {
      toast.error('Failed to request revision');
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: { text: 'Pending Review', class: 'badge-pending' },
      under_review: { text: 'Under Review', class: 'badge-info' },
      approved: { text: 'Approved', class: 'badge-approved' },
      rejected: { text: 'Rejected', class: 'badge-rejected' },
      needs_revision: { text: 'Needs Revision', class: 'badge-warning' }
    };
    const badge = badges[status] || { text: status || 'Unknown', class: 'badge-secondary' };
    return <span className={badge.class}>{badge.text}</span>;
  };

  if (loading) {
    return (
      <Container className="text-center mt-5">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3">Loading request...</p>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="text-center mt-5">
        <Alert variant="danger">
          <h5>Error Loading Request</h5>
          <p>{error}</p>
          <Button variant="primary" onClick={() => navigate('/requests')}>
            Back to Requests
          </Button>
        </Alert>
      </Container>
    );
  }

  if (!request) {
    return (
      <Container className="text-center mt-5">
        <Alert variant="warning">
          <h5>Request Not Found</h5>
          <p>The requested request could not be found.</p>
          <Button variant="primary" onClick={() => navigate('/requests')}>
            Back to Requests
          </Button>
        </Alert>
      </Container>
    );
  }

  // Debug log to see what data we have
  console.log('Rendering request:', {
    id: request.id,
    title: request.title,
    description: request.description,
    created_at: request.created_at,
    user: request.user
  });

  return (
    <Container fluid>
      <div className="mb-4">
        <Button
          variant="link"
          className="text-decoration-none mb-3 p-0"
          onClick={() => navigate('/requests')}
        >
          <ArrowLeft size={20} /> Back to Requests
        </Button>

        <Card className="shadow-sm">
          <Card.Body>
            <div className="d-flex justify-content-between align-items-start mb-3">
              <div>
                <h2 className="mb-2">{request.title || 'Untitled Request'}</h2>
                <div className="d-flex gap-2 align-items-center">
                  {getStatusBadge(request.status)}
                  <Badge bg="secondary">{request.type || 'N/A'}</Badge>
                </div>
              </div>
              {user?.role === 'staff' && (request.status === 'pending' || request.status === 'needs_revision') && (
                <Button
                  variant="outline-primary"
                  onClick={() => navigate(`/requests/edit/${request.id}`)}
                >
                  <Edit size={18} className="me-2" />
                  Edit Request
                </Button>
              )}

              {canAct && (
                <div className="d-flex gap-2">
                  <Button
                    variant="warning"
                    onClick={() => setShowRevisionModal(true)}
                    disabled={submitting}
                  >
                    <RefreshCw size={18} className="me-2" />
                    Request Revision
                  </Button>
                  <Button
                    variant="danger"
                    onClick={() => setShowRejectModal(true)}
                    disabled={submitting}
                  >
                    <XCircle size={18} className="me-2" />
                    Reject
                  </Button>
                  <Button
                    variant="success"
                    onClick={handleApprove}
                    disabled={submitting}
                  >
                    <CheckCircle size={18} className="me-2" />
                    Approve
                  </Button>
                </div>
              )}
            </div>

            <hr />

            <div className="mb-4">
              <h6>Description</h6>
              <p className="text-muted">{request.description || 'No description provided'}</p>
            </div>

            {request.rejection_reason && (
              <Alert variant="danger">
                <strong>Rejection Reason:</strong> {request.rejection_reason}
              </Alert>
            )}

            {request.revision_feedback && (
              <Alert variant="warning">
                <strong>Revision Requested:</strong> {request.revision_feedback}
              </Alert>
            )}

            {request.attachments && request.attachments.length > 0 && (
              <div className="mb-4">
                <h6>Attachments</h6>
                <div className="d-flex gap-2 flex-wrap">
                  {request.attachments.map((file) => (
                    <Button
                      key={file.id}
                      variant="outline-secondary"
                      size="sm"
                      onClick={() => handleDownload(file.id, file.original_name)}
                    >
                      <Download size={16} className="me-1" />
                      {file.original_name}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            <div className="mb-4">
              <h6>Request Information</h6>
              <small className="text-muted d-block">
                Submitted by: {request.user?.name || 'Unknown'} on {request.created_at ? new Date(request.created_at).toLocaleString() : 'Date not available'}
              </small>
              {request.approver && (
                <small classname="text-muted d-block">
                  {request.status === 'approved' ? 'Approved' : 'Processed'} by: {request.approver?.name} on {request.approved_at && new Date(request.approved_at).toLocaleString()}
                </small>
              )}
            </div>

            <hr />

            {/* Comments Section */}
            <CommentSection requestId={request.id} />
          </Card.Body>
        </Card>
      </div>

      {/* Reject Modal */}
      <Modal show={showRejectModal} onHide={() => setShowRejectModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Reject Request</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group>
            <Form.Label>Reason for rejection</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Please provide a reason for rejecting this request..."
              required
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowRejectModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleReject} disabled={submitting}>
            Confirm Reject
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Revision Modal */}
      <Modal show={showRevisionModal} onHide={() => setShowRevisionModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Request Revision</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group>
            <Form.Label>Feedback for revision</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              value={revisionFeedback}
              onChange={(e) => setRevisionFeedback(e.target.value)}
              placeholder="Please provide feedback on what needs to be revised..."
              required
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowRevisionModal(false)}>
            Cancel
          </Button>
          <Button variant="warning" onClick={handleRequestRevision} disabled={submitting}>
            Request Revision
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default RequestDetail;