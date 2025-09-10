import React, { useEffect, useState } from 'react';
import API from '../api';

export default function AccessLogPage() {
  const [logs, setLogs] = useState([]);
  const [staffMap, setStaffMap] = useState({});
  const [cardMap, setCardMap] = useState({});
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const [logsRes, staffRes, cardsRes] = await Promise.all([
          API.get('/accesslogs'),
          API.get('/staff'),
          API.get('/medicalcards'),
        ]);

        const staffDict = {};
        staffRes.data.forEach((s) => {
          staffDict[s.staff_id] = `${s.last_name ?? ''} ${s.first_name} ${s.middle_name}`;
        });

        const cardDict = {};
        cardsRes.data.forEach((c) => {
          cardDict[c.card_id] = c;
        });

        setLogs(logsRes.data);
        setStaffMap(staffDict);
        setCardMap(cardDict);
      } catch (err) {
        console.error('Ошибка загрузки журнала:', err);
        setError('Не удалось загрузить журнал доступа');
      }
    };

    fetchLogs();
  }, []);

  return (
    <div className="container">
      <h2>Журнал доступа к медкартам</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}

      <table>
        <thead>
          <tr>
            <th>Врач</th>
            <th>Карта</th>
            <th>Тип доступа</th>
            <th>Время</th>
          </tr>
        </thead>
        <tbody>
          {logs.map((log) => (
            <tr key={log.log_id}>
              <td>{staffMap[log.doctor_id] ?? `ID ${log.doctor_id}`}</td>
              <td>Карта #{log.card_id}</td>
              <td>{log.access_type === 'view' ? 'Просмотр' : 'Редактирование'}</td>
              <td>{new Date(log.access_time).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
