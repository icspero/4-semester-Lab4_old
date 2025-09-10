import React, { useEffect, useState } from 'react';
import API from '../api';

export default function VisitorsPage() {
  const [visitors, setVisitors] = useState([]);
  const [error, setError] = useState('');
  const [newVisitor, setNewVisitor] = useState({
    full_name: '',
    phone_number: '',
    is_patient: true,
    date_registration: new Date().toISOString()
  });

  useEffect(() => {
    fetchVisitors();
  }, []);

  const fetchVisitors = async () => {
    try {
      const res = await API.get('/visitors');
      setVisitors(res.data);
    } catch (err) {
      console.error('Ошибка загрузки посетителей:', err);
      setError('Не удалось загрузить посетителей');
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setNewVisitor(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleAdd = async () => {
    try {
      await API.post('/visitors', newVisitor);
      setNewVisitor({
        full_name: '',
        phone_number: '',
        is_patient: true,
        date_registration: new Date().toISOString()
      });
      fetchVisitors();
    } catch (err) {
      console.error('Ошибка добавления посетителя:', err);
      alert('Ошибка при добавлении');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Удалить посетителя?')) return;
    try {
      await API.delete(`/visitors/${id}`);
      fetchVisitors();
    } catch (err) {
      console.error('Ошибка удаления:', err);
      alert('Невозможно удалить — возможно, он связан с медкартой');
    }
  };

  return (
    <div className="container">
      <h2>Посетители</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}

      <h3>Добавить нового</h3>
      <input
        type="text"
        name="full_name"
        placeholder="ФИО"
        value={newVisitor.full_name}
        onChange={handleChange}
        required
      />
      <input
        type="text"
        name="phone_number"
        placeholder="Телефон"
        value={newVisitor.phone_number}
        onChange={handleChange}
        required
      />
      <label>
        <input
          type="checkbox"
          name="is_patient"
          checked={newVisitor.is_patient}
          onChange={handleChange}
        />
        Это пациент
      </label>
      <button onClick={handleAdd}>Добавить</button>

      <h3 style={{ marginTop: '20px' }}>Список</h3>
      <ul>
        {visitors.map(v => (
          <li key={v.visitor_id}>
            {v.full_name} — {v.phone_number} ({v.is_patient ? 'пациент' : 'посетитель'})
            <button onClick={() => handleDelete(v.visitor_id)} style={{ marginLeft: '10px' }}>
              Удалить
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
