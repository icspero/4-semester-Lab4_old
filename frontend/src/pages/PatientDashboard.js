import React, { useEffect, useState } from 'react';
import API from '../api';

export default function PatientDashboard({ user }) {
  const [doctor, setDoctor] = useState(null);
  const [card, setCard] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchInfo = async () => {
      try {
        const [visitorsRes, linksRes, staffRes, cardsRes] = await Promise.all([
          API.get('/visitors'),
          API.get('/doctorpatient'),
          API.get('/staff'),
          API.get('/medicalcards')
        ]);

        const visitor = visitorsRes.data.find(v =>
          v.phone_number === user.phone_number
        );

        if (!visitor) {
          setError('Пациент не найден');
          return;
        }

        const link = linksRes.data.find(l => l.patient_id === visitor.visitor_id);
        const doctor = link
          ? staffRes.data.find(s => s.staff_id === link.doctor_id)
          : null;

        const card = cardsRes.data.find(c => c.patient_id === visitor.visitor_id);

        setDoctor(doctor);
        setCard(card);
      } catch (err) {
        console.error(err);
        setError('Ошибка загрузки данных пациента');
      }
    };

    fetchInfo();
  }, [user]);

  return (
    <div style={{ marginTop: '20px' }}>
      <h3>Информация о лечении</h3>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {doctor ? (
        <p>Ваш лечащий врач: {doctor.last_name} {doctor.first_name}</p>
      ) : (
        <p>Врач ещё не назначен</p>
      )}
      {card ? (
        <>
          <p><strong>Диагноз:</strong> {card.diagnosis}</p>
          <p><strong>План лечения:</strong> {card.treatment_plan}</p>
        </>
      ) : (
        <p>Медкарта ещё не оформлена</p>
      )}
    </div>
  );
}
