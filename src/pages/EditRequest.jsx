import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Card, Form, Button, Spinner, Alert, Badge } from 'react-bootstrap';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import { Upload, Trash2, FileText } from 'lucide-react';

const EditRequest = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'concept'
  });
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [existingAttachments, setExistingAttachments] = useState([]);
  const [originalRequest, setOriginalRequest] = useState(null);

  useEffect(() => {
    fetchRequest();
  }, [id]);

  const handleDownload = async (attachmentId, fileName) => {
    try {
      const response = await api.get(`/attachments/download/${attachmentId}`, {
        responseType: 'blob'
      });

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

  const fetchRequest = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/requests/${id}`);
      const request = response.data;

      // Check if user owns this request and status is pending or needs_revision
      if (user?.id !== request.user_id) {
        toast.error('You can only edit your own requests');
        navigate('/requests');
        return;
      }

      if (request.status !== 'pending' && request.status !== 'needs_revision') {
        toast.error('Only pending requests or requests needing revision can be edited');
        navigate(`/requests/${id}`);
        return;
      }

      setOriginalRequest(request);
      setFormData({
        title: request.title,
        description: request.description,
        type: request.type
      });
      setExistingAttachments(request.attachments || []);
    } catch (error) {
      toast.error('Failed to load request');
      navigate('/requests');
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

  const handleRemoveAttachment = async (attachmentId) => {
    if (window.confirm('Are you sure you want to remove this attachment?')) {
      try {
        await api.delete(`/attachments/${attachmentId}`);
        setExistingAttachments(existingAttachments.filter(a => a.id !== attachmentId));
        toast.success('Attachment removed');
      } catch (error) {
        toast.error('Failed to remove attachment');
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const submitData = new FormData();
      submitData.append('title', formData.title);
      submitData.append('description', formData.description);
      submitData.append('type', formData.type);
      submitData.append('_method', 'PUT'); // Add this line

      // Handle new files
      if (selectedFiles && selectedFiles.length > 0) {
        for (let i = 0; i < selectedFiles.length; i++) {
          submitData.append('attachments[]', selectedFiles[i]);
        }
      }

      // Use POST with _method=PUT
      await api.post(`/requests/${id}`, submitData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      toast.success('Request updated successfully');
      navigate(`/requests/${id}`);
    } catch (error) {
      console.error('Update error:', error);
      toast.error(error.response?.data?.message || 'Failed to update request');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Container className="text-center mt-5">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3">Loading request...</p>
      </Container>
    );
  }

  return (
    <Container fluid>
      <div className="mb-4">
        <Button
          variant="link"
          className="text-decoration-none mb-3 p-0"
          onClick={() => navigate(`/requests/${id}`)}
        >
          ← Back to Request
        </Button>

        <Card className="shadow-sm">
          <Card.Header className="bg-white">
            <h4 className="mb-0">Edit Request</h4>
            {originalRequest?.status === 'needs_revision' && originalRequest?.revision_feedback && (
              <Alert variant="warning" className="mt-3 mb-0">
                <strong>DPO Feedback:</strong> {originalRequest.revision_feedback}
              </Alert>
            )}
          </Card.Header>
          <Card.Body>
            <Form onSubmit={handleSubmit}>
              <Form.Group className="mb-3">
                <Form.Label>Title</Form.Label>
                <Form.Control
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  required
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
                  rows={6}
                />
              </Form.Group>

              {/* Existing Attachments */}
              {existingAttachments.map((file) => (
                <div key={file.id} className="d-flex justify-content-between align-items-center p-2 border-bottom">
                  <div>
                    <FileText size={16} className="me-2 text-primary" />
                    <Button
                      variant="link"
                      size="sm"
                      className="p-0 text-decoration-none"
                      onClick={() => handleDownload(file.id, file.original_name)}
                    >
                      {file.original_name}
                    </Button>
                    <small className="text-muted ms-2">
                      ({(file.size / 1024).toFixed(2)} KB)
                    </small>
                  </div>
                  <Button
                    variant="link"
                    size="sm"
                    className="text-danger p-0"
                    onClick={() => handleRemoveAttachment(file.id)}
                  >
                    <Trash2 size={16} />
                  </Button>
                </div>
              ))}

              {/* New Attachments */}
              <Form.Group className="mb-3">
                <Form.Label>Add New Attachments (Optional)</Form.Label>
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
                      {selectedFiles.length} new file(s) selected:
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

              <div className="d-flex justify-content-end gap-2">
                <Button variant="secondary" onClick={() => navigate(`/requests/${id}`)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" disabled={submitting}>
                  {submitting ? 'Saving...' : 'Save Changes'}
                </Button>
              </div>
            </Form>
          </Card.Body>
        </Card>
      </div>
    </Container>
  );
};

export default EditRequest;