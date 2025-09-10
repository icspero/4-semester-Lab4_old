import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import API from '../api';
import { useAuth } from '../authContext';

export default function MedicalCardPage() {
  const { id } = useParams(); // patient_id
  const { user } = useAuth();

  const [card, setCard] = useState(null);
  const [patient, setPatient] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ diagnosis: '', treatment_plan: '' });
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchCard = async () => {
      try {
        const [cardsRes, patientRes] = await Promise.all([
          API.get('/medicalcards'),
          API.get(`/visitors/${id}`)
        ]);

        const found = cardsRes.data.find(c => c.patient_id === parseInt(id));
        setCard(found || null);
        setForm({
          diagnosis: found?.diagnosis || '',
          treatment_plan: found?.treatment_plan || ''
        });
        setPatient(patientRes.data);

        if (found) {
          await API.post('/accesslogs', {
            doctor_id: user.staff_id,
            card_id: found.card_id,
            access_time: new Date().toISOString(),
            access_type: 'view',
          });
        }

      } catch (err) {
        console.error('Ошибка загрузки:', err);
        setError('Ошибка загрузки медкарты');
      }
    };

    fetchCard();
  }, [id, user]);

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleEdit = () => setEditing(true);

  const handleSave = async () => {
    try {
      await API.put(`/medicalcards/${card.card_id}`, {
        patient_id: card.patient_id,
        diagnosis: form.diagnosis,
        treatment_plan: form.treatment_plan
      });

      await API.post('/accesslogs', {
        doctor_id: user.staff_id,
        card_id: card.card_id,
        access_time: new Date().toISOString(),
        access_type: 'edit'
      });

      setCard(prev => ({
        ...prev,
        diagnosis: form.diagnosis,
        treatment_plan: form.treatment_plan,
        updated_at: new Date().toISOString()
      }));

      setEditing(false);
    } catch (err) {
      console.error('Ошибка сохранения:', err);
      alert('Ошибка при сохранении изменений');
    }
  };

  const handleCreate = async () => {
    try {
      const res = await API.post('/medicalcards', {
        patient_id: parseInt(id),
        diagnosis: form.diagnosis,
        treatment_plan: form.treatment_plan
      });

      setCard(res.data);
      alert('Медкарта создана');

      await API.post('/accesslogs', {
        doctor_id: user.staff_id,
        card_id: res.data.card_id,
        access_time: new Date().toISOString(),
        access_type: 'edit'
      });

      if (user.role.name === 'doctor') {
        await API.post('/doctorpatient', {
          doctor_id: user.staff_id,
          patient_id: parseInt(id)
        });
      }

    } catch (err) {
      console.error('Ошибка создания:', err);
      alert('Ошибка при создании карты');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Удалить эту медкарту?')) return;
    try {
      await API.delete(`/medicalcards/${card.card_id}`);
      setCard(null);
      alert('Медкарта удалена');
    } catch (err) {
      alert('Ошибка при удалении');
      console.error(err);
    }
  };

  if (error) return <p style={{ color: 'red' }}>{error}</p>;
  if (!patient) return <p>Загрузка...</p>;

  return (
    <div className="container">
      <h2>Медкарта пациента</h2>
      <p><strong>Пациент:</strong> {patient.full_name}</p>
      <p><strong>Телефон:</strong> {patient.phone_number}</p>

      {card ? (
        editing ? (
          <>
            <label>Диагноз:</label>
            <textarea name="diagnosis" value={form.diagnosis} onChange={handleChange} />
            <label>План лечения:</label>
            <textarea name="treatment_plan" value={form.treatment_plan} onChange={handleChange} />
            <button onClick={handleSave}>Сохранить</button>
          </>
        ) : (
          <>
            <p><strong>Диагноз:</strong> {card.diagnosis}</p>
            <p><strong>План лечения:</strong> {card.treatment_plan}</p>
            <p><strong>Создана:</strong> {new Date(card.created_at).toLocaleString()}</p>
            <p><strong>Обновлена:</strong> {new Date(card.updated_at).toLocaleString()}</p>
            {user.role.name === 'admin' && (
              <>
                <button onClick={handleEdit}>Редактировать</button>
                <button onClick={handleDelete} style={{ marginLeft: '10px', color: 'red' }}>
                  Удалить медкарту
                </button>
              </>
            )}
          </>
        )
      ) : (
        (user.role.name === 'admin' || user.role.name === 'doctor') && (
          <>
            <p>У этого пациента ещё нет медкарты.</p>
            <textarea
              placeholder="Диагноз"
              name="diagnosis"
              value={form.diagnosis}
              onChange={handleChange}
            />
            <textarea
              placeholder="План лечения"
              name="treatment_plan"
              value={form.treatment_plan}
              onChange={handleChange}
            />
            <button onClick={handleCreate}>Создать медкарту</button>
          </>
        )
      )}
    </div>
  );
}