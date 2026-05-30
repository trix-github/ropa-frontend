import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Eye, EyeOff, Building2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [subscriptionError, setSubscriptionError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  // Check for subscription error from previous session
  useEffect(() => {
    const errorMsg = sessionStorage.getItem('subscription_error');
    if (errorMsg) {
      setSubscriptionError(errorMsg);
      sessionStorage.removeItem('subscription_error');
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSubscriptionError('');

    try {
      await login(email, password);
      toast.success('Login successful!');
      navigate('/dashboard');
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Invalid email or password';
      
      // Check if it's a subscription error
      if (err.response?.data?.code === 'SUBSCRIPTION_EXPIRED') {
        setSubscriptionError(errorMsg);
      } else {
        setError(errorMsg);
      }
      
      toast.error('Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center" style={{ 
      background: '#f5f5f5',
      backgroundImage: `radial-gradient(circle at 10% 20%, rgba(67, 97, 238, 0.03) 0%, rgba(67, 97, 238, 0.01) 90%)`
    }}>
      <Container>
        <Row className="justify-content-center">
          <Col md={5}>
            <Card className="shadow-lg border-0 rounded-4" style={{ backdropFilter: 'blur(10px)', background: 'white' }}>
              <Card.Body className="p-5">
                <div className="text-center mb-5">
                  <div className="mb-3">
                    <Building2 size={48} className="text-primary" />
                  </div>
                  <h2 className="fw-bold" style={{ color: '#4361ee' }}>ROPA System</h2>
                  <p className="text-muted mt-2">Data Protection Officer Portal</p>
                </div>
                
                {error && <Alert variant="danger" className="mb-4">{error}</Alert>}
                
                {subscriptionError && (
                  <Alert variant="warning" className="mb-4">
                    <Alert.Heading className="h6">Subscription Required</Alert.Heading>
                    <p className="mb-0">{subscriptionError}</p>
                  </Alert>
                )}
                
                <Form onSubmit={handleSubmit}>
                  {/* Floating Label for Email */}
                  <Form.Group className="mb-4 position-relative">
                    <Form.Control
                      type="email"
                      id="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="py-3"
                      placeholder=" "
                      style={{ height: '58px' }}
                    />
                    <Form.Label 
                      htmlFor="email" 
                      className="position-absolute bg-white px-1"
                      style={{
                        left: '12px',
                        top: '50%',
                        transform: email ? 'translateY(-150%) scale(0.85)' : 'translateY(-50%)',
                        transformOrigin: 'left top',
                        transition: 'all 0.2s ease-out',
                        color: '#6c757d',
                        pointerEvents: 'none',
                        fontSize: email ? '0.85rem' : '1rem',
                        marginBottom: 0
                      }}
                    >
                      Email Address
                    </Form.Label>
                  </Form.Group>

                  {/* Floating Label for Password with Show/Hide */}
                  <Form.Group className="mb-4 position-relative">
                    <Form.Control
                      type={showPassword ? "text" : "password"}
                      id="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="py-3"
                      placeholder=" "
                      style={{ height: '58px', paddingRight: '45px' }}
                    />
                    <Form.Label 
                      htmlFor="password" 
                      className="position-absolute bg-white px-1"
                      style={{
                        left: '12px',
                        top: '50%',
                        transform: password ? 'translateY(-150%) scale(0.85)' : 'translateY(-50%)',
                        transformOrigin: 'left top',
                        transition: 'all 0.2s ease-out',
                        color: '#6c757d',
                        pointerEvents: 'none',
                        fontSize: password ? '0.85rem' : '1rem',
                        marginBottom: 0
                      }}
                    >
                      Password
                    </Form.Label>
                    <Button
                      variant="link"
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="position-absolute end-0 top-50 translate-middle-y me-2 p-0"
                      style={{ 
                        textDecoration: 'none', 
                        color: '#6c757d',
                        zIndex: 10,
                        background: 'transparent',
                        border: 'none'
                      }}
                    >
                      {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </Button>
                  </Form.Group>

                  <Button 
                    type="submit" 
                    variant="primary"
                    className="w-100 py-3 fw-semibold mb-3"
                    disabled={loading}
                    style={{
                      background: 'linear-gradient(135deg, #4361ee 0%, #3a56d4 100%)',
                      border: 'none',
                      borderRadius: '8px',
                      fontWeight: 600
                    }}
                  >
                    {loading ? 'Logging in...' : 'Login'}
                  </Button>

                  <div className="text-center mt-3">
                    <Link to="/forgot-password" className="text-decoration-none small">
                      Forgot Password?
                    </Link>
                  </div>
                </Form>

                <div className="text-center mt-4 pt-2">
                  <small className="text-muted">
                    <hr className="my-3" />
                    <div className="mt-3">
                      <strong>Demo Credentials:</strong><br />
                      Super Admin: superadmin@ropa.com / password123<br />
                      Org Admin: orgadmin@testorg.com / password123<br />
                      DPO: dpo@testorg.com / password123
                    </div>
                  </small>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default Login;