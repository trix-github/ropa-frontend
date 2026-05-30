import React from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { Container, Navbar, Nav, NavDropdown } from 'react-bootstrap';
import { LayoutDashboard, FileText, Users, Building2, LogOut, UserCircle, BarChart3 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
//import toast from 'react-hot-toast';
import SessionTimeout from '../common/SessionTimeout';

const Layout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    // toast.success('Logged out successfully');
    navigate('/login');
  };

  const getNavItems = () => {
  const items = [
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/requests', label: 'Requests', icon: FileText },
  ];

  // Add Reports for DPO
  if (user?.role === 'dpo') {
    items.push({ path: '/reports', label: 'Reports', icon: BarChart3 });
  }

  if (user?.role === 'super_admin' || user?.role === 'org_admin') {
    items.push({ path: '/users', label: 'Users', icon: Users });
  }

  if (user?.role === 'super_admin') {
    items.push({ path: '/organisations', label: 'Organisations', icon: Building2 });
  }

  return items;
};

  return (
    <>
      <SessionTimeout timeout={2} /> {/* 10 minutes inactivity */}
      <Navbar expand="lg" className="navbar-custom sticky-top">
        <Container fluid>
          <Navbar.Brand 
            onClick={() => navigate('/dashboard')} 
            style={{ cursor: 'pointer' }} 
            className="fw-bold"
          >
            ROPA System
          </Navbar.Brand>
          <Navbar.Toggle aria-controls="basic-navbar-nav" />
          <Navbar.Collapse id="basic-navbar-nav">
            <Nav className="me-auto">
              {getNavItems().map((item) => (
                <Nav.Link 
                  key={item.path} 
                  onClick={() => navigate(item.path)}
                  className="d-flex align-items-center gap-2"
                >
                  <item.icon size={18} />
                  {item.label}
                </Nav.Link>
              ))}
            </Nav>
            <Nav>
              <NavDropdown 
                title={
                  <div className="d-flex align-items-center gap-2">
                    <UserCircle size={20} />
                    <span>{user?.name}</span>
                  </div>
                }
                align="end"
              >
                <NavDropdown.Item>
                  <div className="d-flex flex-column">
                    <strong>{user?.name}</strong>
                    <small className="text-muted">{user?.email}</small>
                  </div>
                </NavDropdown.Item>
                <NavDropdown.Divider />
                <NavDropdown.Item onClick={() => navigate('/profile')}>
                  <UserCircle size={16} className="me-2" />
                  Profile Settings
                </NavDropdown.Item>
                <NavDropdown.Item onClick={handleLogout} className="text-danger">
                  <LogOut size={16} className="me-2" />
                  Logout
                </NavDropdown.Item>
              </NavDropdown>
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>
      <Container fluid className="main-content">
        <Outlet />
      </Container>
    </>
  );
};

export default Layout;