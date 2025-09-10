import React, { useEffect, useState } from 'react';
import API from '../api';
import { useNavigate } from 'react-router-dom';

export default function AllMedicalCardsPage() {
  const [cards, setCards] = useState([]);
  const [patients, setPatients] = useState([]);
  const [error, setError] = useState('');
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [form, setForm] = useState({ diagnosis: '', treatment_plan: '' });
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [cardsRes, patientsRes] = await Promise.all([
          API.get('/medicalcards'),
          API.get('/visitors'),
        ]);

        setCards(cardsRes.data);
        setPatients(patientsRes.data.filter(p => p.is_patient));
      } catch (err) {
        console.error('Ошибка загрузки карт:', err);
        setError('Не удалось загрузить медкарты');
      }
    };

    fetchData();
  }, []);

  const getPatientName = (id) => {
    const p = patients.find(v => v.visitor_id === id);
    return p ? p.full_name : `Пациент ID ${id}`;
  };

  const handleCreate = async () => {
    try {
      const res = await API.post('/medicalcards', {
        patient_id: parseInt(selectedPatientId),
        diagnosis: form.diagnosis,
        treatment_plan: form.treatment_plan
      });
      setCards(prev => [...prev, res.data]);
      alert('Медкарта создана');
      setForm({ diagnosis: '', treatment_plan: '' });
    } catch (err) {
      alert('Ошибка при создании карты');
      console.error(err);
    }
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="container">
      <h2>Все медкарты</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}

      {cards.length === 0 && (
        <div style={{ marginBottom: '20px' }}>
          <h4>Создать медкарту</h4>
          <select
            value={selectedPatientId}
            onChange={(e) => setSelectedPatientId(e.target.value)}
          >
            <option value="">Выберите пациента</option>
            {patients.map((p) => (
              <option key={p.visitor_id} value={p.visitor_id}>{p.full_name}</option>
            ))}
          </select>
          <br />
          <textarea
            placeholder="Диагноз"
            name="diagnosis"
            value={form.diagnosis}
            onChange={handleFormChange}
          />
          <textarea
            placeholder="План лечения"
            name="treatment_plan"
            value={form.treatment_plan}
            onChange={handleFormChange}
          />
          <button onClick={handleCreate} disabled={!selectedPatientId}>Создать</button>
        </div>
      )}

      {cards.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Пациент</th>
              <th>Диагноз</th>
              <th>План лечения</th>
              <th>Создана</th>
              <th>Действие</th>
            </tr>
          </thead>
          <tbody>
            {cards.map(card => (
              <tr key={card.card_id}>
                <td>{getPatientName(card.patient_id)}</td>
                <td>{card.diagnosis}</td>
                <td>{card.treatment_plan}</td>
                <td>{new Date(card.created_at).toLocaleString()}</td>
                <td>
                  <button onClick={() => navigate(`/medicalcards/${card.patient_id}`)}>
                    Открыть
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}