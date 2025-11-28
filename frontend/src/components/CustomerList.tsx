import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Customer } from '../types/Customer';
import { apiService } from '../services/api';

const CustomerList: React.FC = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await apiService.getAllCustomers();
      setCustomers(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load customers');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to delete ${name}?`)) {
      return;
    }

    try {
      await apiService.deleteCustomer(id);
      setCustomers(customers.filter(customer => customer.customer_id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete customer');
    }
  };

  const filteredCustomers = customers.filter(customer =>
    customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="card">
        <div className="loading">Loading customers...</div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="card-header">
        <h1 className="card-title">Customer Management</h1>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem' }}>
          <input
            type="text"
            placeholder="Search customers..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="form-control"
            style={{ maxWidth: '300px' }}
          />
          <Link to="/create" className="btn btn-primary">
            Add New Customer
          </Link>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          {error}
          <button 
            onClick={loadCustomers} 
            className="btn btn-secondary"
            style={{ marginLeft: '1rem' }}
          >
            Retry
          </button>
        </div>
      )}

      {filteredCustomers.length === 0 ? (
        <div className="empty-state">
          <h3>No customers found</h3>
          <p>
            {customers.length === 0 
              ? "Get started by adding your first customer."
              : "No customers match your search criteria."
            }
          </p>
          {customers.length === 0 && (
            <Link to="/create" className="btn btn-primary">
              Add First Customer
            </Link>
          )}
        </div>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Registration Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredCustomers.map((customer) => (
              <tr key={customer.customer_id}>
                <td>{customer.name}</td>
                <td>{customer.email}</td>
                <td>{customer.phone || 'N/A'}</td>
                <td>{new Date(customer.registration_date).toLocaleDateString()}</td>
                <td>
                  <Link 
                    to={`/customer/${customer.customer_id}`} 
                    className="btn btn-primary"
                  >
                    View
                  </Link>
                  <Link 
                    to={`/edit/${customer.customer_id}`} 
                    className="btn btn-secondary"
                  >
                    Edit
                  </Link>
                  <button
                    onClick={() => handleDelete(customer.customer_id, customer.name)}
                    className="btn btn-danger"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default CustomerList;
