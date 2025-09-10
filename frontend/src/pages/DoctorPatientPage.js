import React, { useEffect, useState } from 'react';
import API from '../api';

export default function DoctorPatientPage() {
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [links, setLinks] = useState([]);
  const [newLink, setNewLink] = useState({ doctor_id: '', patient_id: '' });

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    try {
      const [staffRes, patientRes, linkRes] = await Promise.all([
        API.get('/staff'),
        API.get('/visitors'),
        API.get('/doctorpatient'),
      ]);

      const doctorsOnly = staffRes.data.filter(s => s.role.name === 'doctor');
      const patientsOnly = patientRes.data.filter(p => p.is_patient);

      setDoctors(doctorsOnly);
      setPatients(patientsOnly);
      setLinks(linkRes.data);
    } catch (err) {
      console.error('Ошибка загрузки данных:', err);
    }
  };

  const handleChange = (e) => {
    setNewLink(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleAdd = async () => {
    if (!newLink.doctor_id || !newLink.patient_id) return;

    try {
      await API.post('/doctorpatient', {
        doctor_id: parseInt(newLink.doctor_id),
        patient_id: parseInt(newLink.patient_id),
      });
      setNewLink({ doctor_id: '', patient_id: '' });
      fetchAll();
    } catch (err) {
      console.error('Ошибка добавления связи:', err);
      alert('Связь уже существует или неверные данные.');
    }
  };

  const handleDelete = async (doctor_id, patient_id) => {
    if (!window.confirm('Удалить эту связь?')) return;

    try {
      await API.delete('/doctorpatient', {
        data: { doctor_id, patient_id }
      });
      fetchAll();
    } catch (err) {
      console.error('Ошибка удаления связи:', err);
    }
  };

  return (
    <div className="container">
      <h2>Связи врач–пациент</h2>

      <div>
        <select name="doctor_id" value={newLink.doctor_id} onChange={handleChange}>
          <option value="">Выберите врача</option>
          {doctors.map(d => (
            <option key={d.staff_id} value={d.staff_id}>
              {d.last_name ?? ''} {d.first_name} {d.middle_name}
            </option>
          ))}
        </select>

        <select name="patient_id" value={newLink.patient_id} onChange={handleChange}>
          <option value="">Выберите пациента</option>
          {patients.map(p => (
            <option key={p.visitor_id} value={p.visitor_id}>
              {p.full_name}
            </option>
          ))}
        </select>

        <button onClick={handleAdd}>Добавить связь</button>
      </div>

      <h3 style={{ marginTop: '20px' }}>Текущие связи</h3>
      <ul>
        {links.map(link => {
          const doctor = doctors.find(d => d.staff_id === link.doctor_id);
          const patient = patients.find(p => p.visitor_id === link.patient_id);
          return (
            <li key={`${link.doctor_id}-${link.patient_id}`}>
              {doctor ? `${doctor.last_name ?? ''} ${doctor.first_name}` : `Врач ${link.doctor_id}`} — 
              {patient ? patient.full_name : `Пациент ${link.patient_id}`}
              <button onClick={() => handleDelete(link.doctor_id, link.patient_id)} style={{ marginLeft: '10px' }}>
                Удалить
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
