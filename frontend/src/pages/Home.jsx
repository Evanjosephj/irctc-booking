import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { searchTrains } from '../services/api';

const Home = () => {
  const [searchData, setSearchData] = useState({
    source: '',
    destination: '',
    date: ''
  });
  const [trains, setTrains] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState('');
  
  const navigate = useNavigate();

  const handleChange = (e) => {
    setSearchData({
      ...searchData,
      [e.target.name]: e.target.value
    });
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    setSearched(true);

    if (!searchData.source || !searchData.destination || !searchData.date) {
      setError('Please fill in all fields');
      setLoading(false);
      return;
    }

    try {
      const response = await searchTrains(searchData);
      setTrains(response.data);
    } catch (error) {
      console.error('Search error:', error);
      setError(error.response?.data?.message || 'Failed to search trains');
    }
    setLoading(false);
  };

  const handleBookNow = (train) => {
    navigate('/book', { state: { train, travelDate: searchData.date } });
  };

  return (
    <div className="container" style={{ paddingTop: '40px', paddingBottom: '40px' }}>
      <h1 style={{ textAlign: 'center', color: '#1a56db', marginBottom: '30px' }}>
        Search Trains
      </h1>

      {/* Search Form */}
      <div className="search-section">
        <form onSubmit={handleSearch}>
          <div className="form-row">
            <div className="form-group">
              <label>From (Source)</label>
              <input
                type="text"
                name="source"
                value={searchData.source}
                onChange={handleChange}
                placeholder="e.g., Delhi"
                required
              />
            </div>

            <div className="form-group">
              <label>To (Destination)</label>
              <input
                type="text"
                name="destination"
                value={searchData.destination}
                onChange={handleChange}
                placeholder="e.g., Mumbai"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Travel Date</label>
            <input
              type="date"
              name="date"
              value={searchData.date}
              onChange={handleChange}
              min={new Date().toISOString().split('T')[0]}
              required
            />
          </div>

          {error && (
            <div className="alert alert-error">
              {error}
            </div>
          )}

          <button 
            type="submit" 
            className="btn btn-primary"
            disabled={loading}
            style={{ width: '100%', padding: '14px' }}
          >
            {loading ? 'Searching...' : '🔍 Search Trains'}
          </button>
        </form>
      </div>

      {/* Search Results */}
      {searched && (
        <div style={{ marginTop: '40px' }}>
          <h2 style={{ marginBottom: '20px', color: '#374151' }}>
            Available Trains ({trains.length})
          </h2>

          {trains.length === 0 ? (
            <div className="empty-state">
              <h3>No trains found</h3>
              <p>Try searching with different source and destination</p>
            </div>
          ) : (
            trains.map((train) => (
              <div key={train.id} className="train-card">
                <div className="train-info">
                  <h3>{train.trainNumber} - {train.trainName}</h3>
                  <div className="train-details">
                    <div>
                      <strong>From:</strong> {train.source}
                    </div>
                    <div>
                      <strong>To:</strong> {train.destination}
                    </div>
                    <div>
                      <strong>Departure:</strong> {train.departureTime}
                    </div>
                    <div>
                      <strong>Arrival:</strong> {train.arrivalTime}
                    </div>
                    <div>
                      <strong>Available Seats:</strong>{' '}
                      <span className="badge badge-success">{train.availableSeats}</span>
                    </div>
                  </div>
                </div>
                
                <div className="train-price">
                  <div className="price">₹{train.price}</div>
                  <button 
                    className="btn btn-success"
                    onClick={() => handleBookNow(train)}
                    disabled={train.availableSeats === 0}
                  >
                    {train.availableSeats === 0 ? 'Sold Out' : 'Book Now'}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default Home;