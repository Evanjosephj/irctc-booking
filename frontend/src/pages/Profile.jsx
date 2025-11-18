import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

const Profile = () => {
  const { user } = useContext(AuthContext);

  return (
    <div className="container" style={{ paddingTop: '40px', paddingBottom: '40px' }}>
      <h1 style={{ textAlign: 'center', color: '#1a56db', marginBottom: '30px' }}>
        My Profile
      </h1>

      <div className="card" style={{ maxWidth: '600px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <div style={{
            width: '100px',
            height: '100px',
            borderRadius: '50%',
            background: user?.role === 'admin' ? '#dc2626' : '#1a56db',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '2.5rem',
            margin: '0 auto 20px'
          }}>
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <h2 style={{ marginBottom: '10px', color: '#374151' }}>{user?.name}</h2>
          <span className={`badge ${user?.role === 'admin' ? 'badge-danger' : 'badge-info'}`}>
            {user?.role === 'admin' ? 'Administrator' : 'Regular User'}
          </span>
        </div>

        <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: '20px' }}>
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', color: '#6b7280', marginBottom: '5px', fontWeight: '600' }}>
              Email Address
            </label>
            <div style={{ fontSize: '1.1rem', color: '#374151' }}>
              {user?.email}
            </div>
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', color: '#6b7280', marginBottom: '5px', fontWeight: '600' }}>
              Phone Number
            </label>
            <div style={{ fontSize: '1.1rem', color: '#374151' }}>
              {user?.phone}
            </div>
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', color: '#6b7280', marginBottom: '5px', fontWeight: '600' }}>
              User ID
            </label>
            <div style={{ fontSize: '0.9rem', color: '#6b7280', fontFamily: 'monospace' }}>
              {user?.id}
            </div>
          </div>

          {user?.role === 'admin' && (
            <div className="alert alert-info" style={{ marginTop: '20px' }}>
              <strong>Admin Privileges:</strong>
              <ul style={{ marginTop: '10px', marginLeft: '20px' }}>
                <li>Add new train routes</li>
                <li>Manage existing trains</li>
                <li>View all bookings</li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;