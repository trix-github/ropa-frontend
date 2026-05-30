import React from 'react';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { XCircle, ArrowRight } from 'lucide-react';

const PaymentCancelled = () => {
  const navigate = useNavigate();

  return (
    <Container className="mt-5">
      <Row className="justify-content-center">
        <Col md={6}>
          <Card className="text-center shadow-sm border-0 rounded-4">
            <Card.Body className="p-5">
              <div className="mb-4">
                <XCircle size={64} className="text-warning" />
              </div>
              <h3 className="mb-3">Payment Cancelled</h3>
              <p className="text-muted mb-4">
                You cancelled the payment process. No charges were made.
                You can try again whenever you're ready.
              </p>
              <Button variant="primary" onClick={() => navigate('/dashboard')}>
                Return to Dashboard
                <ArrowRight size={16} className="ms-2" />
              </Button>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default PaymentCancelled;