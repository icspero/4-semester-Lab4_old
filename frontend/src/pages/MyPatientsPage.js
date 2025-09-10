import React, { useEffect, useState } from 'react';
import API from '../api';
import { useAuth } from '../authContext';
import { useNavigate } from 'react-router-dom';

export default function MyPatientsPage() {
  const { user } = useAuth();
  const [patients, setPatients] = useState([]);
  const [allVisitors, setAllVisitors] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchPatients = async () => {
      try {
        const [linksRes, visitorsRes] = await Promise.all([
          API.get('/doctorpatient'),
          API.get('/visitors'),
        ]);

        const linkedPatientIds = linksRes.data
          .filter(link => link.doctor_id === user.staff_id)
          .map(link => link.patient_id);

        const patientsList = visitorsRes.data.filter(v =>
          linkedPatientIds.includes(v.visitor_id)
        );

        setPatients(patientsList);
        setAllVisitors(visitorsRes.data);
        setLoading(false);
      } catch (err) {
        console.error('Ошибка при загрузке пациентов', err);
        setLoading(false);
      }
    };

    if (user) fetchPatients();
  }, [user]);

  if (loading) return <p>Загрузка пациентов...</p>;

  return (
    <div className="container">
      <h2>Мои пациенты</h2>
      {patients.length === 0 ? (
        <p>Нет прикреплённых пациентов.</p>
      ) : (
        <ul>
          {patients.map((p) => (
            <li key={p.visitor_id}>
              {p.full_name} — {p.phone_number} {' '}
              <button onClick={() => navigate(`/medicalcards/${p.visitor_id}`)}>
                Открыть медкарту
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
