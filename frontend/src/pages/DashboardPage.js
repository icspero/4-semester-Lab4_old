import React, { useEffect, useState } from 'react';
import { useAuth } from '../authContext';
import { useNavigate } from 'react-router-dom';
import API from '../api';
import PatientDashboard from './PatientDashboard';

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [unlinkedPatients, setUnlinkedPatients] = useState([]);
  const [selectedId, setSelectedId] = useState('');

  useEffect(() => {
    const fetchUnlinkedPatients = async () => {
      try {
        const [linksRes, visitorsRes] = await Promise.all([
          API.get('/doctorpatient'),
          API.get('/visitors')
        ]);

        const linkedIds = linksRes.data
          .filter(link => link.doctor_id === user.staff_id)
          .map(link => link.patient_id);

        const unlinked = visitorsRes.data
          .filter(p => p.is_patient && !linkedIds.includes(p.visitor_id));

        setUnlinkedPatients(unlinked);
      } catch (err) {
        console.error('Ошибка загрузки пациентов:', err);
      }
    };

    if (user && user.role.name === 'doctor') {
      fetchUnlinkedPatients();
    }
  }, [user]);

  if (!user) return <p>Загрузка...</p>;

  return (
    <div className="container">
      <h2>Добро пожаловать, {user.last_name} {user.first_name} {user.middle_name}</h2>
      <p>Ваша роль: <strong>{user.role.name}</strong></p>

      {user.role.name === 'doctor' && (
        <div>
          <button onClick={() => navigate('/patients')}>Мои пациенты</button>

          <h4 style={{ marginTop: '20px' }}>Добавить медкарту новому пациенту</h4>
          <select
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
          >
            <option value="">Выберите пациента</option>
            {unlinkedPatients.map((p) => (
              <option key={p.visitor_id} value={p.visitor_id}>{p.full_name}</option>
            ))}
          </select>
          <button
            disabled={!selectedId}
            onClick={() => navigate(`/medicalcards/${selectedId}`)}
            style={{ marginLeft: '10px' }}
          >
            Создать медкарту
          </button>
        </div>
      )}

      {user.role.name === 'admin' && (
        <div style={{ marginTop: '20px' }}>
          <button onClick={() => navigate('/staff')}>Сотрудники</button>
          <button onClick={() => navigate('/roles')} style={{ marginLeft: '10px' }}>Роли</button>
          <button onClick={() => navigate('/visitors')} style={{ marginLeft: '10px' }}>Посетители</button>
          <button onClick={() => navigate('/medicalcards')} style={{ marginLeft: '10px' }}>Все медкарты</button>
          <button onClick={() => navigate('/doctor-patient')} style={{ marginLeft: '10px' }}>Связи врач–пациент</button>
          <button onClick={() => navigate('/accesslogs')} style={{ marginLeft: '10px' }}>Журнал доступа</button>
        </div>
      )}

      {user.role.name === 'patient' && (
        <PatientDashboard user={user} />
      )}
    </div>
  );
}