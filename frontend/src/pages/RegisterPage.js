import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api';

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    first_name: '',
    middle_name: '',
    last_name: '',
    phone_number: '',
    login: '',
    password: '',
    role_id: ''
  });

  const [roles, setRoles] = useState([]);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const res = await API.get('/roles');
        setRoles(res.data);
      } catch (err) {
        console.error('Ошибка загрузки ролей', err);
      }
    };
    fetchRoles();
  }, []);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      await API.post('/register', formData);
      navigate('/login');
    } catch (err) {
      setError('Ошибка регистрации: возможно, логин уже занят.');
    }
  };

  return (
    <div className="container">
      <h2>Регистрация</h2>
      <form onSubmit={handleSubmit}>
        <input name="first_name" placeholder="Имя" value={formData.first_name} onChange={handleChange} required />
        <input name="middle_name" placeholder="Отчество" value={formData.middle_name} onChange={handleChange} required />
        <input name="last_name" placeholder="Фамилия" value={formData.last_name} onChange={handleChange} />
        <input name="phone_number" placeholder="Телефон" value={formData.phone_number} onChange={handleChange} required />
        <input name="login" placeholder="Логин" value={formData.login} onChange={handleChange} required />
        <input type="password" name="password" placeholder="Пароль" value={formData.password} onChange={handleChange} required />

        <select name="role_id" value={formData.role_id} onChange={handleChange} required>
          <option value="">Выберите роль</option>
          {roles.map(role => (
            <option key={role.role_id} value={role.role_id}>{role.name}</option>
          ))}
        </select>

        <button type="submit">Зарегистрироваться</button>
      </form>
      {error && <p style={{ color: 'red' }}>{error}</p>}
    </div>
  );
}
