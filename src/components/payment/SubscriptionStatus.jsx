import React, { useState, useEffect } from 'react';
import { Card, Button, Badge, Alert, Modal, Spinner } from 'react-bootstrap';
import { CreditCard, Calendar, AlertCircle, CheckCircle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';

const SubscriptionStatus = () => {
  const { user } = useAuth();
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState('monthly');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (user?.organisation_id) {
      fetchSubscriptionStatus();
    }
  }, [user]);

  // Check URL for payment redirect
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const sessionId = urlParams.get('session_id');
    const organisationId = urlParams.get('organisation_id');
    
    if (sessionId && organisationId) {
      // Verify payment
      api.get(`/verify-payment?session_id=${sessionId}&organisation_id=${organisationId}`)
        .then(response => {
          if (response.data.success) {
            toast.success('Payment successful! Subscription activated.');
            fetchSubscriptionStatus();
          }
        })
        .catch(error => {
          toast.error('Payment verification failed');
        });
      
      // Clean URL
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  const fetchSubscriptionStatus = async () => {
    try {
      const response = await api.get(`/organisations/${user.organisation_id}/subscription-status`);
      setSubscription(response.data);
    } catch (error) {
      console.error('Failed to fetch subscription:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubscribe = async () => {
    setProcessing(true);
    try {
      const response = await api.post(`/organisations/${user.organisation_id}/create-checkout`, {
        plan: selectedPlan
      });
      
      // Redirect to Stripe checkout
      window.location.href = response.data.checkout_url;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to initiate payment');
      setProcessing(false);
    }
  };

  const getStatusBadge = () => {
    if (!subscription) return null;
    
    if (subscription.is_active) {
      return <Badge bg="success" className="ms-2">Active</Badge>;
    } else if (subscription.status === 'expired') {
      return <Badge bg="danger" className="ms-2">Expired</Badge>;
    } else {
      return <Badge bg="warning" className="ms-2">Pending</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="text-center py-4">
        <Spinner animation="border" variant="primary" />
      </div>
    );
  }

  return (
    <>
      <Card className="shadow-sm mb-4">
        <Card.Header className="bg-white">
          <div className="d-flex align-items-center">
            <CreditCard size={20} className="me-2 text-primary" />
            <h5 className="mb-0">Subscription Status</h5>
            {getStatusBadge()}
          </div>
        </Card.Header>
        <Card.Body>
          {subscription?.is_active ? (
            <>
              <Alert variant="success">
                <CheckCircle size={18} className="me-2" />
                Your subscription is active until {subscription.ends_at ? new Date(subscription.ends_at).toLocaleDateString() : 'N/A'}
              </Alert>
              <div className="row">
                <div className="col-md-6">
                  <small className="text-muted">Current Plan</small>
                  <p className="fw-bold mb-0">
                    {subscription.plan === 'yearly' ? 'Yearly' : 'Monthly'} Subscription
                  </p>
                </div>
                <div className="col-md-6">
                  <small className="text-muted">Days Remaining</small>
                  <p className="fw-bold mb-0">{subscription.days_remaining} days</p>
                </div>
              </div>
            </>
          ) : (
            <>
              <Alert variant="warning">
                <AlertCircle size={18} className="me-2" />
                Your subscription has {subscription?.status === 'expired' ? 'expired' : 'not been activated yet'}.
                Please subscribe to continue using the service.
              </Alert>
              <Button variant="primary" onClick={() => setShowPaymentModal(true)}>
                <CreditCard size={16} className="me-2" />
                Subscribe Now
              </Button>
            </>
          )}
        </Card.Body>
      </Card>

      {/* Payment Modal */}
      <Modal show={showPaymentModal} onHide={() => setShowPaymentModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Choose Subscription Plan</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="mb-3">
            <div className="form-check mb-2">
              <input
                className="form-check-input"
                type="radio"
                name="plan"
                id="monthly"
                value="monthly"
                checked={selectedPlan === 'monthly'}
                onChange={(e) => setSelectedPlan(e.target.value)}
              />
              <label className="form-check-label" htmlFor="monthly">
                <strong>Monthly Plan</strong> - $29/month
              </label>
            </div>
            <div className="form-check">
              <input
                className="form-check-input"
                type="radio"
                name="plan"
                id="yearly"
                value="yearly"
                checked={selectedPlan === 'yearly'}
                onChange={(e) => setSelectedPlan(e.target.value)}
              />
              <label className="form-check-label" htmlFor="yearly">
                <strong>Yearly Plan</strong> - $290/year (Save 2 months)
              </label>
            </div>
          </div>
          <div className="alert alert-info">
            <small>✓ Secure payment via Stripe</small><br />
            <small>✓ Automatic renewal</small><br />
            <small>✓ Cancel anytime</small>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowPaymentModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSubscribe} disabled={processing}>
            {processing ? <Spinner size="sm" /> : 'Proceed to Payment'}
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default SubscriptionStatus;