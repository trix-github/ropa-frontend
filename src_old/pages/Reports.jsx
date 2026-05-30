import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Spinner, Table, Badge } from 'react-bootstrap';
import { useAuth } from '../contexts/AuthContext';
import { 
  FileText, CheckCircle, XCircle, Clock, Eye, 
  MessageCircle, TrendingUp, PieChart, Download, 
  Calendar, Printer, BarChart3 
} from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart as RePieChart, Pie, Cell, LineChart, Line
} from 'recharts';

const Reports = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState({
    start_date: new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0],
    end_date: new Date().toISOString().split('T')[0]
  });
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    under_review: 0,
    approved: 0,
    rejected: 0,
    needs_revision: 0,
    approval_rate: 0,
    rejection_rate: 0,
    average_response_time: 0,
    total_comments: 0,
    average_comments_per_request: 0
  });
  const [requests, setRequests] = useState([]);
  const [trendData, setTrendData] = useState([]);
  const [statusData, setStatusData] = useState([]);

  const COLORS = {
    pending: '#ffd166',
    under_review: '#17a2b8',
    approved: '#06d6a0',
    rejected: '#ef476f',
    needs_revision: '#ffb703'
  };

  useEffect(() => {
    fetchReportData();
  }, [dateRange]);

  const fetchReportData = async () => {
    try {
      setLoading(true);
      
      // Fetch all requests
      const response = await api.get('/requests');
      let allRequests = response.data.data || [];
      
      // Filter by date range
      const filteredRequests = allRequests.filter(req => {
        const createdDate = new Date(req.created_at).toISOString().split('T')[0];
        return createdDate >= dateRange.start_date && createdDate <= dateRange.end_date;
      });
      
      setRequests(filteredRequests);
      
      // Calculate statistics
      const total = filteredRequests.length;
      const pending = filteredRequests.filter(r => r.status === 'pending').length;
      const under_review = filteredRequests.filter(r => r.status === 'under_review').length;
      const approved = filteredRequests.filter(r => r.status === 'approved').length;
      const rejected = filteredRequests.filter(r => r.status === 'rejected').length;
      const needs_revision = filteredRequests.filter(r => r.status === 'needs_revision').length;
      
      const approval_rate = total > 0 ? ((approved / total) * 100).toFixed(1) : 0;
      const rejection_rate = total > 0 ? ((rejected / total) * 100).toFixed(1) : 0;
      
      // Calculate average response time (time from creation to approval/rejection)
      const respondedRequests = filteredRequests.filter(r => r.approved_at);
      const totalResponseTime = respondedRequests.reduce((sum, r) => {
        const created = new Date(r.created_at);
        const responded = new Date(r.approved_at);
        const days = Math.ceil((responded - created) / (1000 * 60 * 60 * 24));
        return sum + days;
      }, 0);
      const average_response_time = respondedRequests.length > 0 
        ? (totalResponseTime / respondedRequests.length).toFixed(1) 
        : 0;
      
      // Calculate total comments
      let total_comments = 0;
      filteredRequests.forEach(req => {
        total_comments += req.comments?.length || 0;
      });
      const average_comments_per_request = total > 0 ? (total_comments / total).toFixed(1) : 0;
      
      setStats({
        total,
        pending,
        under_review,
        approved,
        rejected,
        needs_revision,
        approval_rate,
        rejection_rate,
        average_response_time,
        total_comments,
        average_comments_per_request
      });
      
      // Prepare status distribution data for pie chart
      setStatusData([
        { name: 'Pending', value: pending, color: COLORS.pending },
        { name: 'Under Review', value: under_review, color: COLORS.under_review },
        { name: 'Approved', value: approved, color: COLORS.approved },
        { name: 'Rejected', value: rejected, color: COLORS.rejected },
        { name: 'Needs Revision', value: needs_revision, color: COLORS.needs_revision }
      ].filter(item => item.value > 0));
      
      // Prepare trend data by month
      const monthlyData = {};
      filteredRequests.forEach(req => {
        const month = new Date(req.created_at).toLocaleString('default', { month: 'short', year: 'numeric' });
        if (!monthlyData[month]) {
          monthlyData[month] = { month, total: 0, approved: 0, rejected: 0 };
        }
        monthlyData[month].total++;
        if (req.status === 'approved') monthlyData[month].approved++;
        if (req.status === 'rejected') monthlyData[month].rejected++;
      });
      setTrendData(Object.values(monthlyData));
      
    } catch (error) {
      console.error('Error fetching report data:', error);
      toast.error('Failed to load report data');
    } finally {
      setLoading(false);
    }
  };

  const handleDateChange = (e) => {
    setDateRange({
      ...dateRange,
      [e.target.name]: e.target.value
    });
  };

  const exportToCSV = () => {
    const headers = ['Request ID', 'Title', 'Type', 'Status', 'Created Date', 'Comments Count', 'Approved/Rejected Date'];
    const csvData = requests.map(req => [
      req.id,
      `"${req.title.replace(/"/g, '""')}"`,
      req.type,
      req.status,
      new Date(req.created_at).toLocaleDateString(),
      req.comments?.length || 0,
      req.approved_at ? new Date(req.approved_at).toLocaleDateString() : 'N/A'
    ]);
    
    const csvContent = [headers, ...csvData].map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `report_${dateRange.start_date}_to_${dateRange.end_date}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success('Report exported successfully');
  };

  const printReport = () => {
    window.print();
  };

  const statCards = [
    { title: 'Total Requests', value: stats.total, icon: FileText, color: '#4361ee', bg: '#e8eeff' },
    { title: 'Approval Rate', value: `${stats.approval_rate}%`, icon: TrendingUp, color: '#06d6a0', bg: '#e6faf5' },
    { title: 'Rejection Rate', value: `${stats.rejection_rate}%`, icon: XCircle, color: '#ef476f', bg: '#fee7eb' },
    { title: 'Avg Response Time', value: `${stats.average_response_time} days`, icon: Clock, color: '#ffb703', bg: '#fff3e0' },
    { title: 'Total Comments', value: stats.total_comments, icon: MessageCircle, color: '#17a2b8', bg: '#e6f4f5' },
    { title: 'Comments/Request', value: stats.average_comments_per_request, icon: MessageCircle, color: '#6c757d', bg: '#f4f4f4' },
  ];

  if (loading) {
    return (
      <Container className="text-center mt-5">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3">Loading report data...</p>
      </Container>
    );
  }

  return (
    <Container fluid className="print-container">
      {/* Header with Date Filter */}
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap print-hide">
        <div>
          <h2 className="mb-2">Reports & Analytics</h2>
          <p className="text-muted">Comprehensive statistics and insights for data protection requests</p>
        </div>
        <div className="d-flex gap-3 flex-wrap">
          <Form.Group className="d-flex gap-2 align-items-center">
            <Form.Label className="mb-0">From:</Form.Label>
            <Form.Control
              type="date"
              name="start_date"
              value={dateRange.start_date}
              onChange={handleDateChange}
              style={{ width: '130px' }}
            />
          </Form.Group>
          <Form.Group className="d-flex gap-2 align-items-center">
            <Form.Label className="mb-0">To:</Form.Label>
            <Form.Control
              type="date"
              name="end_date"
              value={dateRange.end_date}
              onChange={handleDateChange}
              style={{ width: '130px' }}
            />
          </Form.Group>
          <Button variant="outline-primary" onClick={exportToCSV}>
            <Download size={16} className="me-2" />
            Export CSV
          </Button>
          <Button variant="outline-secondary" onClick={printReport}>
            <Printer size={16} className="me-2" />
            Print
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <Row className="mb-4">
        {statCards.map((stat, idx) => (
          <Col md={2} key={idx} className="mb-3">
            <Card className="border-0 shadow-sm h-100">
              <Card.Body>
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <h6 className="text-muted mb-1 small">{stat.title}</h6>
                    <h3 className="mb-0 fw-bold">{stat.value}</h3>
                  </div>
                  <div className="rounded-circle p-2" style={{ backgroundColor: stat.bg }}>
                    <stat.icon size={24} color={stat.color} />
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Charts Row */}
      <Row className="mb-4">
        <Col md={6} className="mb-3">
          <Card className="shadow-sm">
            <Card.Header className="bg-white">
              <h5 className="mb-0">
                <PieChart size={18} className="me-2" />
                Request Status Distribution
              </h5>
            </Card.Header>
            <Card.Body style={{ height: '350px' }}>
              {statusData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <RePieChart>
                    <Pie
                      data={statusData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {statusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </RePieChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center text-muted py-5">No data available</div>
              )}
            </Card.Body>
          </Card>
        </Col>

        <Col md={6} className="mb-3">
          <Card className="shadow-sm">
            <Card.Header className="bg-white">
              <h5 className="mb-0">
                <BarChart3 size={18} className="me-2" />
                Monthly Trend
              </h5>
            </Card.Header>
            <Card.Body style={{ height: '350px' }}>
              {trendData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="total" fill="#4361ee" name="Total Requests" />
                    <Bar dataKey="approved" fill="#06d6a0" name="Approved" />
                    <Bar dataKey="rejected" fill="#ef476f" name="Rejected" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center text-muted py-5">No data available</div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Status Summary Cards */}
      <Row className="mb-4">
        <Col md={12}>
          <Card className="shadow-sm">
            <Card.Header className="bg-white">
              <h5 className="mb-0">Status Summary</h5>
            </Card.Header>
            <Card.Body>
              <Row>
                <Col md={2} className="text-center">
                  <div className="p-3 border rounded">
                    <h4 className="text-warning mb-0">{stats.pending}</h4>
                    <small className="text-muted">Pending</small>
                  </div>
                </Col>
                <Col md={2} className="text-center">
                  <div className="p-3 border rounded">
                    <h4 className="text-info mb-0">{stats.under_review}</h4>
                    <small className="text-muted">Under Review</small>
                  </div>
                </Col>
                <Col md={2} className="text-center">
                  <div className="p-3 border rounded">
                    <h4 className="text-success mb-0">{stats.approved}</h4>
                    <small className="text-muted">Approved</small>
                  </div>
                </Col>
                <Col md={2} className="text-center">
                  <div className="p-3 border rounded">
                    <h4 className="text-danger mb-0">{stats.rejected}</h4>
                    <small className="text-muted">Rejected</small>
                  </div>
                </Col>
                <Col md={2} className="text-center">
                  <div className="p-3 border rounded">
                    <h4 className="text-warning mb-0">{stats.needs_revision}</h4>
                    <small className="text-muted">Needs Revision</small>
                  </div>
                </Col>
                <Col md={2} className="text-center">
                  <div className="p-3 border rounded bg-primary bg-opacity-10">
                    <h4 className="text-primary mb-0">{stats.total}</h4>
                    <small className="text-muted">Total</small>
                  </div>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Requests List Table */}
      <Card className="shadow-sm">
        <Card.Header className="bg-white">
          <h5 className="mb-0">
            <FileText size={18} className="me-2" />
            Request Details
          </h5>
        </Card.Header>
        <Card.Body className="table-responsive">
          <Table hover className="mb-0">
            <thead>
              <tr>
                <th>ID</th>
                <th>Title</th>
                <th>Type</th>
                <th>Status</th>
                <th>Comments</th>
                <th>Created</th>
                <th>Response Time</th>
              </tr>
            </thead>
            <tbody>
              {requests.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-4">
                    No requests found in this date range
                  </td>
                </tr>
              ) : (
                requests.map((req) => {
                  const responseTime = req.approved_at 
                    ? Math.ceil((new Date(req.approved_at) - new Date(req.created_at)) / (1000 * 60 * 60 * 24))
                    : null;
                  return (
                    <tr 
                      key={req.id} 
                      style={{ cursor: 'pointer' }} 
                      onClick={() => window.open(`/requests/${req.id}`, '_blank')}
                    >
                      <td>#{req.id}</td>
                      <td>{req.title}</td>
                      <td><Badge bg="secondary">{req.type}</Badge></td>
                      <td>
                        <span className={`badge-${req.status}`}>
                          {req.status?.replace('_', ' ')}
                        </span>
                      </td>
                      <td>
                        <Badge bg="info">
                          <MessageCircle size={12} className="me-1" />
                          {req.comments?.length || 0}
                        </Badge>
                      </td>
                      <td>{new Date(req.created_at).toLocaleDateString()}</td>
                      <td>{responseTime ? `${responseTime} days` : 'Pending'}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </Table>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default Reports;