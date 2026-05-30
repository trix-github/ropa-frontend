import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Button, Spinner, Alert } from 'react-bootstrap';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle, XCircle, ArrowRight } from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [verifying, setVerifying] = useState(true);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    verifyPayment();
  }, []);

  const verifyPayment = async () => {
    const sessionId = searchParams.get('session_id');
    const organisationId = searchParams.get('organisation_id');

    if (!sessionId || !organisationId) {
      setError('Invalid payment session');
      setVerifying(false);
      return;
    }

    try {
      // Use axios directly with full URL or configure api to handle external URLs
      const response = await fetch(`http://localhost:8000/api/verify-payment?session_id=${sessionId}&organisation_id=${organisationId}`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        }
      });
      
      const data = await response.json();

      if (data.success) {
        setSuccess(true);
        toast.success('Payment successful! Your subscription is now active.');
        
        // Redirect to dashboard after 3 seconds
        setTimeout(() => {
          navigate('/dashboard');
        }, 3000);
      } else {
        setError(data.message || 'Payment verification failed');
      }
    } catch (err) {
      console.error('Verification error:', err);
      setError('Failed to verify payment. Please contact support.');
    } finally {
      setVerifying(false);
    }
  };

  if (verifying) {
    return (
      <Container className="text-center mt-5">
        <Spinner animation="border" variant="primary" size="lg" />
        <p className="mt-3">Verifying your payment...</p>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="mt-5">
        <Row className="justify-content-center">
          <Col md={6}>
            <Card className="text-center shadow-sm border-0 rounded-4">
              <Card.Body className="p-5">
                <div className="mb-4">
                  <XCircle size={64} className="text-danger" />
                </div>
                <h3 className="mb-3">Payment Verification Failed</h3>
                <p className="text-muted mb-4">{error}</p>
                <Button variant="primary" onClick={() => navigate('/dashboard')}>
                  Go to Dashboard
                  <ArrowRight size={16} className="ms-2" />
                </Button>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    );
  }

  return (
    <Container className="mt-5">
      <Row className="justify-content-center">
        <Col md={6}>
          <Card className="text-center shadow-sm border-0 rounded-4">
            <Card.Body className="p-5">
              <div className="mb-4">
                <CheckCircle size={64} className="text-success" />
              </div>
              <h3 className="mb-3">Payment Successful!</h3>
              <p className="text-muted mb-4">
                Your subscription has been activated successfully. You will be redirected to the dashboard shortly.
              </p>
              <Button variant="primary" onClick={() => navigate('/dashboard')}>
                Go to Dashboard Now
                <ArrowRight size={16} className="ms-2" />
              </Button>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default PaymentSuccess;