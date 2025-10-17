import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import AppointmentModal from '../components/AppointmentModal';
import NewAppointmentModal from '../components/NewAppointmentModal';
import { Paper, Box, Typography, FormControl, InputLabel, Select, MenuItem, Button } from '@mui/material';
import { jwtDecode } from 'jwt-decode';

// Componente customizado para a notificação de confirmação
const ConfirmToast = ({ closeToast, onConfirm, message }) => (
  <div>
    <p>{message}</p>
    <Button onClick={() => { onConfirm(); closeToast(); }} variant="contained" color="error" size="small" sx={{ mr: 1 }}>Sim, apagar</Button>
    <Button onClick={closeToast} variant="outlined" size="small">Não</Button>
  </div>
);

const Dashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [dentists, setDentists] = useState([]);
  const [selectedDentistId, setSelectedDentistId] = useState('');
  const [events, setEvents] = useState([]);
  const [patients, setPatients] = useState([]);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [selectedEventInfo, setSelectedEventInfo] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      const userData = jwtDecode(token);
      setUser(userData);
      if (userData.cargo === 'dentista') {
        setSelectedDentistId(userData.id);
      } else {
        setSelectedDentistId('all');
      }
    }
  }, []);

  const handleLogoutForTokenError = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  }, [navigate]);

  useEffect(() => {
    if (user && user.cargo !== 'dentista') {
      const token = localStorage.getItem('token');
      const fetchDentists = async () => {
        try {
          const response = await axios.get('http://localhost:3001/api/users/dentistas', { headers: { Authorization: `Bearer ${token}` } });
          setDentists(response.data);
        } catch (error) { console.error("Erro ao buscar dentistas:", error); }
      };
      fetchDentists();
    }
  }, [user]);

  const refreshData = useCallback(async () => {
    if (!selectedDentistId) return;
    const token = localStorage.getItem('token');
    if (!token) { handleLogoutForTokenError(); return; }
    const getColorByStatus = (status) => {
      switch (status) {
        case 'confirmado': return '#28a745';
        case 'cancelada': return '#dc3545';
        case 'nao_compareceu': return '#ffc107';
        case 'realizada': return '#6c757d';
        case 'agendado': default: return '#007bff';
      }
    };
    try {
      const urlAppointments = `http://localhost:3001/api/appointments?dentistaId=${selectedDentistId}`;
      const urlPatients = `http://localhost:3001/api/patients`;
      const [appointmentsRes, patientsRes] = await Promise.all([
        axios.get(urlAppointments, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(urlPatients, { headers: { Authorization: `Bearer ${token}` } })
      ]);
      const formattedEvents = appointmentsRes.data.map(ag => ({
          id: ag.id, title: ag.paciente_nome, start: ag.data_hora,
          backgroundColor: getColorByStatus(ag.status), borderColor: getColorByStatus(ag.status),
          textColor: ag.status === 'nao_compareceu' ? '#000' : '#fff',
          extendedProps: { status: ag.status, paciente_id: ag.paciente_id, procedimento: ag.procedimento }
      }));
      setEvents(formattedEvents);
      setPatients(patientsRes.data);
    } catch (error) {
      console.error("Erro ao buscar dados:", error);
      if (error.response && (error.response.status === 401 || error.response.status === 403)) { handleLogoutForTokenError(); }
    }
  }, [selectedDentistId, handleLogoutForTokenError]);

  useEffect(() => { refreshData(); }, [refreshData]);

  const handleEventClick = async (clickInfo) => {
    console.log('1. Clique no evento detectado!');
    const token = localStorage.getItem('token');
    const pacienteId = clickInfo.event.extendedProps.paciente_id;

    console.log('2. Buscando detalhes para o paciente com ID:', pacienteId);

    try {
      const response = await axios.get(`http://localhost:3001/api/patients/${pacienteId}`, { headers: { Authorization: `Bearer ${token}` } });
      
      console.log('3. Chamada à API bem-sucedida! Resposta:', response.data);
      
      setSelectedEventInfo({ event: clickInfo.event, patient: response.data });
      setIsDetailModalOpen(true);
      
      console.log('4. Abrindo o modal...');
    } catch (error) {
      console.log('5. OCORREU UM ERRO! Entrou no bloco catch.');
      console.error("Objeto de erro completo:", error); // Esta linha vai nos mostrar o erro detalhado
    }
  };

  const handleDateClick = (arg) => {
    setSelectedDate(arg.dateStr);
    setIsNewModalOpen(true);
  };

  const handleUpdateAppointment = async (appointmentId, updatedData) => {
    const token = localStorage.getItem('token');
    try {
      await axios.put(`http://localhost:3001/api/appointments/${appointmentId}`, updatedData, { headers: { Authorization: `Bearer ${token}` } });
      setIsDetailModalOpen(false);
      refreshData();
      toast.success('Agendamento atualizado com sucesso!');
    } catch (error) {
      console.error("Erro ao atualizar agendamento:", error);
      toast.error("Não foi possível atualizar o agendamento.");
    }
  };

  const handleDeleteAppointment = async (appointmentId) => {
    const performDelete = async () => {
      const token = localStorage.getItem('token');
      try {
        await axios.delete(`http://localhost:3001/api/appointments/${appointmentId}`, { headers: { Authorization: `Bearer ${token}` } });
        setIsDetailModalOpen(false);
        refreshData();
        toast.success('Agendamento apagado com sucesso!');
      } catch (error) {
        console.error("Erro ao apagar agendamento:", error);
        toast.error("Não foi possível apagar o agendamento.");
      }
    };
    toast.warn(<ConfirmToast onConfirm={performDelete} message="Tem certeza que deseja apagar?" />, {
      position: "top-center", autoClose: false, closeOnClick: false, draggable: false,
    });
  };

  return (
    <>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography component="h1" variant="h4" sx={{ fontFamily: 'Poppins, sans-serif', fontWeight: 700 }}>
          <span style={{ color: '#333' }}>ODONTOLOGIA</span>{' '}<span style={{ color: '#d4af37' }}>VIDAL</span>
        </Typography>
        {user && user.cargo !== 'dentista' && (
          <FormControl sx={{ m: 1, minWidth: 220 }} size="small">
            <InputLabel id="dentist-select-label">Visualizar Agenda de</InputLabel>
            <Select
              labelId="dentist-select-label"
              value={selectedDentistId}
              label="Visualizar Agenda de"
              onChange={(e) => setSelectedDentistId(e.target.value)}
            >
              <MenuItem value="all">Todos os Dentistas</MenuItem>
              {dentists.map(dentist => (<MenuItem key={dentist.id} value={dentist.id}>{dentist.nome}</MenuItem>))}
            </Select>
          </FormControl>
        )}
      </Box>
      <Paper elevation={3} sx={{ p: 2 }}>
        <FullCalendar
          plugins={[dayGridPlugin, interactionPlugin]}
          initialView="dayGridMonth" locale="pt-br" events={events}
          eventClick={handleEventClick} dateClick={handleDateClick}
          headerToolbar={{ left: 'prev,next today', center: 'title', right: '' }}
          buttonText={{ today: 'Hoje' }}
          dayHeaderFormat={{ weekday: 'short' }}
          height="calc(90vh - 110px)"
        />
      </Paper>
      <AppointmentModal isOpen={isDetailModalOpen} onClose={() => setIsDetailModalOpen(false)} eventInfo={selectedEventInfo} onUpdate={handleUpdateAppointment} onDelete={handleDeleteAppointment} />
      <NewAppointmentModal isOpen={isNewModalOpen} onClose={() => setIsNewModalOpen(false)} selectedDate={selectedDate} patients={patients} onAppointmentCreated={refreshData} user={user} dentists={dentists} selectedDentistId={selectedDentistId} />
    </>
  );
};

export default Dashboard;