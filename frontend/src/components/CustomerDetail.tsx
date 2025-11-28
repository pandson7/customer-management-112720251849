import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Customer } from '../types/Customer';
import { apiService } from '../services/api';

const CustomerDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      loadCustomer(id);
    }
  }, [id]);

  const loadCustomer = async (customerId: string) => {
    try {
      setLoading(true);
      setError(null);
      const data = await apiService.getCustomer(customerId);
      setCustomer(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load customer');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!customer || !id) return;

    if (!window.confirm(`Are you sure you want to delete ${customer.name}?`)) {
      return;
    }

    try {
      await apiService.deleteCustomer(id);
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete customer');
    }
  };

  if (loading) {
    return (
      <div className="card">
        <div className="loading">Loading customer details...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card">
        <div className="alert alert-error">
          {error}
          <div style={{ marginTop: '1rem' }}>
            <button onClick={() => id && loadCustomer(id)} className="btn btn-secondary">
              Retry
            </button>
            <Link to="/" className="btn btn-primary" style={{ marginLeft: '1rem' }}>
              Back to List
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="card">
        <div className="empty-state">
          <h3>Customer not found</h3>
          <p>The customer you're looking for doesn't exist.</p>
          <Link to="/" className="btn btn-primary">
            Back to List
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="card-header">
        <h1 className="card-title">Customer Details</h1>
        <div style={{ marginTop: '1rem' }}>
          <Link to="/" className="btn btn-secondary">
            ← Back to List
          </Link>
          <Link to={`/edit/${customer.customer_id}`} className="btn btn-primary">
            Edit Customer
          </Link>
          <button onClick={handleDelete} className="btn btn-danger">
            Delete Customer
          </button>
        </div>
      </div>

      <div className="customer-detail">
        <div className="detail-section">
          <h3 style={{ marginBottom: '1rem', color: '#2c3e50' }}>Basic Information</h3>
          
          <div className="detail-label">Name</div>
          <div className="detail-value">{customer.name}</div>

          <div className="detail-label">Email</div>
          <div className="detail-value">
            <a href={`mailto:${customer.email}`} style={{ color: '#3498db', textDecoration: 'none' }}>
              {customer.email}
            </a>
          </div>

          <div className="detail-label">Phone</div>
          <div className="detail-value">
            {customer.phone ? (
              <a href={`tel:${customer.phone}`} style={{ color: '#3498db', textDecoration: 'none' }}>
                {customer.phone}
              </a>
            ) : (
              'Not provided'
            )}
          </div>

          <div className="detail-label">Address</div>
          <div className="detail-value">{customer.address || 'Not provided'}</div>
        </div>

        <div className="detail-section">
          <h3 style={{ marginBottom: '1rem', color: '#2c3e50' }}>Account Information</h3>
          
          <div className="detail-label">Customer ID</div>
          <div className="detail-value" style={{ fontFamily: 'monospace', fontSize: '0.9rem' }}>
            {customer.customer_id}
          </div>

          <div className="detail-label">Registration Date</div>
          <div className="detail-value">
            {new Date(customer.registration_date).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </div>

          <div className="detail-label">Created At</div>
          <div className="detail-value">
            {new Date(customer.created_at).toLocaleString('en-US', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}
          </div>

          <div className="detail-label">Last Updated</div>
          <div className="detail-value">
            {new Date(customer.updated_at).toLocaleString('en-US', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerDetail;
