import React, { useEffect, useState } from 'react';
import API from '../api';
import { useAuth } from '../authContext';

export default function StaffPage() {
  const { user } = useAuth();
  const [staffList, setStaffList] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStaff = async () => {
      try {
        const res = await API.get('/staff');
        setStaffList(res.data);
      } catch (err) {
        console.error('Ошибка загрузки сотрудников:', err);
        setError('Не удалось загрузить список сотрудников.');
      }
    };
    fetchStaff();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Удалить сотрудника?')) return;

    try {
      await API.delete(`/staff/${id}`);
      setStaffList((prev) => prev.filter((s) => s.staff_id !== id));
    } catch (err) {
      console.error('Ошибка удаления:', err);
      alert('Не удалось удалить сотрудника.');
    }
  };

  if (error) return <p style={{ color: 'red' }}>{error}</p>;

  return (
    <div className="container">
      <h2>Сотрудники</h2>
      <table>
        <thead>
          <tr>
            <th>ФИО</th>
            <th>Логин</th>
            <th>Телефон</th>
            <th>Роль</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {staffList.map((s) => (
            <tr key={s.staff_id}>
              <td>{s.last_name ?? ''} {s.first_name} {s.middle_name}</td>
              <td>{s.login}</td>
              <td>{s.phone_number}</td>
              <td>{s.role.name}</td>
              <td>
                <button onClick={() => handleDelete(s.staff_id)}>Удалить</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
