import React, { useEffect, useState } from 'react';
import API from '../api';

export default function RolesPage() {
  const [roles, setRoles] = useState([]);
  const [newRole, setNewRole] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchRoles();
  }, []);

  const fetchRoles = async () => {
    try {
      const res = await API.get('/roles');
      setRoles(res.data);
    } catch (err) {
      console.error('Ошибка загрузки ролей:', err);
      setError('Не удалось загрузить роли');
    }
  };

  const handleAdd = async () => {
    if (!newRole.trim()) return;

    try {
      await API.post('/roles', { name: newRole });
      setNewRole('');
      fetchRoles();
    } catch (err) {
      console.error('Ошибка добавления роли:', err);
      alert('Ошибка при добавлении роли. Возможно, такая уже существует.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Удалить эту роль?')) return;

    try {
      await API.delete(`/roles/${id}`);
      fetchRoles();
    } catch (err) {
      console.error('Ошибка удаления роли:', err);
      alert('Невозможно удалить роль — она, возможно, используется сотрудниками.');
    }
  };

  return (
    <div className="container">
      <h2>Управление ролями</h2>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      <div style={{ marginBottom: '20px' }}>
        <input
          type="text"
          placeholder="Новая роль"
          value={newRole}
          onChange={(e) => setNewRole(e.target.value)}
        />
        <button onClick={handleAdd}>Добавить</button>
      </div>

      <ul>
        {roles.map((role) => (
          <li key={role.role_id}>
            {role.name}
            <button onClick={() => handleDelete(role.role_id)} style={{ marginLeft: '10px' }}>
              Удалить
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
