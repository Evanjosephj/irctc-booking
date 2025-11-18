import { useState, useEffect } from 'react';
import { getAllTrains, addTrain, deleteTrain } from '../services/api';

const Admin = () => {
  const [trains, setTrains] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    trainNumber: '',
    trainName: '',
    source: '',
    destination: '',
    departureTime: '',
    arrivalTime: '',
    availableSeats: '',
    price: ''
  });

  useEffect(() => {
    fetchTrains();
  }, []);

  const fetchTrains = async () => {
    try {
      const response = await getAllTrains();
      setTrains(response.data);
    } catch (error) {
      console.error('Fetch trains error:', error);
      setError('Failed to load trains');
    }
    setLoading(false);
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      await addTrain(formData);
      alert('Train added successfully!');
      setFormData({
        trainNumber: '',
        trainName: '',
        source: '',
        destination: '',
        departureTime: '',
        arrivalTime: '',
        availableSeats: '',
        price: ''
      });
      setShowForm(false);
      fetchTrains();
    } catch (error) {
      console.error('Add train error:', error);
      setError(error.response?.data?.message || 'Failed to add train');
    }
  };

  const handleDelete = async (trainId) => {
    if (!window.confirm('Are you sure you want to delete this train?')) {
      return;
    }

    try {
      await deleteTrain(trainId);
      alert('Train deleted successfully!');
      fetchTrains();
    } catch (error) {
      console.error('Delete train error:', error);
      alert(error.response?.data?.message || 'Failed to delete train');
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ paddingTop: '40px' }}>
        <div className="loading">
          <h2>Loading admin panel...</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingTop: '40px', paddingBottom: '40px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <h1 style={{ color: '#dc2626' }}>🔧 Admin Panel</h1>
        <button 
          className="btn btn-success"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? 'Cancel' : '+ Add New Train'}
        </button>
      </div>

      {/* Add Train Form */}
      {showForm && (
        <div className="card" style={{ marginBottom: '30px', background: '#f0f9ff' }}>
          <h3 style={{ marginBottom: '20px', color: '#1a56db' }}>Add New Train</h3>

          {error && (
            <div className="alert alert-error">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Train Number *</label>
                <input
                  type="text"
                  name="trainNumber"
                  value={formData.trainNumber}
                  onChange={handleChange}
                  placeholder="e.g., 12301"
                  required
                />
              </div>

              <div className="form-group">
                <label>Train Name *</label>
                <input
                  type="text"
                  name="trainName"
                  value={formData.trainName}
                  onChange={handleChange}
                  placeholder="e.g., Rajdhani Express"
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Source Station *</label>
                <input
                  type="text"
                  name="source"
                  value={formData.source}
                  onChange={handleChange}
                  placeholder="e.g., Delhi"
                  required
                />
              </div>

              <div className="form-group">
                <label>Destination Station *</label>
                <input
                  type="text"
                  name="destination"
                  value={formData.destination}
                  onChange={handleChange}
                  placeholder="e.g., Mumbai"
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Departure Time *</label>
                <input
                  type="time"
                  name="departureTime"
                  value={formData.departureTime}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Arrival Time *</label>
                <input
                  type="time"
                  name="arrivalTime"
                  value={formData.arrivalTime}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Total Seats *</label>
                <input
                  type="number"
                  name="availableSeats"
                  value={formData.availableSeats}
                  onChange={handleChange}
                  placeholder="e.g., 100"
                  min="1"
                  required
                />
              </div>

              <div className="form-group">
                <label>Price (₹) *</label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  placeholder="e.g., 1500"
                  min="1"
                  required
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary" style={{ marginTop: '10px' }}>
              Add Train
            </button>
          </form>
        </div>
      )}

      {/* Trains List */}
      <h2 style={{ marginBottom: '20px', color: '#374151' }}>
        All Trains ({trains.length})
      </h2>

      {trains.length === 0 ? (
        <div className="empty-state">
          <h3>No trains available</h3>
          <p>Click "Add New Train" to add your first train route</p>
        </div>
      ) : (
        <div className="table" style={{ overflowX: 'auto' }}>
          <table className="table">
            <thead>
              <tr>
                <th>Train Number</th>
                <th>Train Name</th>
                <th>Route</th>
                <th>Timing</th>
                <th>Seats</th>
                <th>Price</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {trains.map((train) => (
                <tr key={train.id}>
                  <td><strong>{train.trainNumber}</strong></td>
                  <td>{train.trainName}</td>
                  <td>
                    {train.source} → {train.destination}
                  </td>
                  <td>
                    {train.departureTime} - {train.arrivalTime}
                  </td>
                  <td>
                    <span className="badge badge-info">
                      {train.availableSeats} / {train.totalSeats}
                    </span>
                  </td>
                  <td>
                    <strong style={{ color: '#059669' }}>₹{train.price}</strong>
                  </td>
                  <td>
                    <button 
                      className="btn btn-danger"
                      onClick={() => handleDelete(train.id)}
                      style={{ padding: '0.4rem 1rem', fontSize: '0.9rem' }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Admin;