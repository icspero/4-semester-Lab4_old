import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../authContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  const fullName = `${user.first_name} ${user.middle_name} ${user.last_name ?? ''}`.trim();

  return (
    <nav style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', background: '#ddd' }}>
      <div>
        <Link to="/dashboard"><strong>Панель</strong></Link>
      </div>
      <div>
        <span style={{ marginRight: '15px' }}>{fullName} ({user.role.name})</span>
        <button onClick={handleLogout}>Выйти</button>
      </div>
    </nav>
  );
}
