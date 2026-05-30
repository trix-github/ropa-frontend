import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Spinner } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import SubscriptionStatus from '../components/payment/SubscriptionStatus';
import { FileText, CheckCircle, Clock, Eye, MessageCircle } from 'lucide-react';
import api from '../services/api';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    under_review: 0,
    approved: 0,
    rejected: 0,
    needs_revision: 0
  });
  const [loading, setLoading] = useState(true);
  const [recentRequests, setRecentRequests] = useState([]);

  useEffect(() => {
    fetchDashboardData();
    // Only run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await api.get('/requests');
      const requests = response.data.data || [];
      
      setStats({
        total: requests.length,
        pending: requests.filter(r => r.status === 'pending').length,
        under_review: requests.filter(r => r.status === 'under_review').length,
        approved: requests.filter(r => r.status === 'approved').length,
        rejected: requests.filter(r => r.status === 'rejected').length,
        needs_revision: requests.filter(r => r.status === 'needs_revision').length,
      });
      
      setRecentRequests(requests.slice(0, 5));
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCardClick = (status) => {
    if (status === 'total') {
      navigate('/requests');
    } else {
      navigate(`/requests?status=${status}`);
    }
  };

  const handleRequestClick = (requestId) => {
    navigate(`/requests/${requestId}`);
  };

  const statCards = [
    { 
      title: 'Total Requests', 
      value: stats.total, 
      icon: FileText, 
      color: 'primary', 
      bg: 'primary bg-opacity-10',
      status: 'total'
    },
    { 
      title: 'Pending', 
      value: stats.pending, 
      icon: Clock, 
      color: 'warning', 
      bg: 'warning bg-opacity-10',
      status: 'pending'
    },
    { 
      title: 'Under Review', 
      value: stats.under_review, 
      icon: Eye, 
      color: 'info', 
      bg: 'info bg-opacity-10',
      status: 'under_review'
    },
    { 
      title: 'Approved', 
      value: stats.approved, 
      icon: CheckCircle, 
      color: 'success', 
      bg: 'success bg-opacity-10',
      status: 'approved'
    },
    { 
      title: 'Needs Revision', 
      value: stats.needs_revision, 
      icon: MessageCircle, 
      color: 'warning', 
      bg: 'warning bg-opacity-10',
      status: 'needs_revision'
    },
  ];

  if (loading) {
    return (
      <Container className="text-center mt-5">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3">Loading dashboard...</p>
      </Container>
    );
  }

  return (
    <Container fluid>
      <div className="mb-4">
        <h2 className="mb-2">Welcome back, {user?.name}!</h2>
        {user?.role === 'org_admin' && <SubscriptionStatus />}
        <p className="text-muted">
          {user?.role === 'dpo' 
            ? 'Review and manage data protection requests' 
            : 'Track and monitor your requests'}
        </p>
      </div>

      <Row className="mb-4">
        {statCards.map((stat, idx) => (
          <Col md={2} key={idx} className="mb-3">
            <Card 
              className={`border-0 shadow-sm h-100 ${stat.bg} cursor-pointer`}
              style={{ cursor: 'pointer', transition: 'transform 0.2s' }}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
              onClick={() => handleCardClick(stat.status)}
            >
              <Card.Body>
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <h6 className="text-muted mb-2">{stat.title}</h6>
                    <h3 className="mb-0 fw-bold">{stat.value}</h3>
                  </div>
                  <stat.icon size={40} className={`text-${stat.color} opacity-75`} />
                </div>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      <Card className="shadow-sm">
        <Card.Header className="bg-white d-flex justify-content-between align-items-center">
          <h5 className="mb-0">Recent Requests</h5>
          <button 
            className="btn btn-link text-decoration-none"
            onClick={() => navigate('/requests')}
          >
            View All →
          </button>
        </Card.Header>
        <Card.Body>
          {recentRequests.length === 0 ? (
            <p className="text-muted text-center my-4">No requests found</p>
          ) : (
            recentRequests.map((request) => (
              <div 
                key={request.id} 
                className="mb-3 p-3 border rounded-3 cursor-pointer"
                style={{ cursor: 'pointer', transition: 'all 0.2s' }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8f9fa'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                onClick={() => handleRequestClick(request.id)}
              >
                <div className="d-flex justify-content-between align-items-start">
                  <div className="flex-grow-1">
                    <div className="d-flex align-items-center gap-2 mb-2">
                      <h6 className="mb-0">{request.title}</h6>
                    </div>
                    <p className="text-muted small mb-2">{request.description?.substring(0, 100) || 'No description'}...</p>
                    <small className="text-muted">
                      Type: {request.type} • Created: {request.created_at ? new Date(request.created_at).toLocaleDateString() : 'Date not available'}
                      {request.user && ` • By: ${request.user.name}`}
                    </small>
                  </div>
                </div>
              </div>
            ))
          )}
        </Card.Body>
      </Card>
    </Container>
  );
};

export default Dashboard;