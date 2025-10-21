import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FormControl, InputLabel, Select, MenuItem } from '@mui/material';
import './AppointmentModal.css';

// Define a URL base da API usando a variável de ambiente ou o localhost como padrão
const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const NewAppointmentModal = ({ isOpen, onClose, selectedDate, patients, onAppointmentCreated, user, dentists, selectedDentistId }) => {
  const [isNewPatient, setIsNewPatient] = useState(false);
  const [pacienteId, setPacienteId] = useState('');
  const [procedimento, setProcedimento] = useState('');
  const [horario, setHorario] = useState('09:00');
  const [newPatientName, setNewPatientName] = useState('');
  const [newPatientPhone, setNewPatientPhone] = useState('');
  const [newPatientCpf, setNewPatientCpf] = useState('');
  const [newPatientObs, setNewPatientObs] = useState('');
  const [dentistaId, setDentistaId] = useState('');

  useEffect(() => {
    if (isOpen && user) {
      if (user.cargo === 'dentista') {
        setDentistaId(user.id);
      } else {
        setDentistaId(selectedDentistId === 'all' ? '' : selectedDentistId);
      }
    }
  }, [isOpen, user, selectedDentistId]);

  if (!isOpen) return null;

  const handleClose = () => {
    setIsNewPatient(false);
    setPacienteId('');
    setProcedimento('');
    setHorario('09:00');
    setNewPatientName('');
    setNewPatientPhone('');
    setNewPatientCpf('');
    setNewPatientObs('');
    setDentistaId('');
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    let finalPatientId = pacienteId;

    if (!dentistaId) {
      toast.error('Por favor, selecione o dentista responsável.');
      return;
    }
    
    try {
      if (isNewPatient) {
        if (!newPatientName) {
          toast.error('O nome do novo paciente é obrigatório.');
          return;
        }
        // --- ALTERAÇÃO AQUI ---
        const patientResponse = await axios.post(`${apiUrl}/api/patients`, { nome: newPatientName, telefone: newPatientPhone, cpf: newPatientCpf, observacoes: newPatientObs }, { headers: { Authorization: `Bearer ${token}` } });
        finalPatientId = patientResponse.data.paciente.id;
      }

      if (!finalPatientId) {
        toast.error('Por favor, selecione um paciente.');
        return;
      }

      const data_hora = `${selectedDate} ${horario}:00`;
      // --- ALTERAÇÃO AQUI ---
      await axios.post(`${apiUrl}/api/appointments`, {
        paciente_id: finalPatientId,
        data_hora,
        procedimento,
        dentista_id: dentistaId
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      onAppointmentCreated();
      handleClose();
      toast.success('Agendamento salvo com sucesso!');
    } catch (err) {
      console.error("Erro ao criar agendamento:", err);
      toast.error(err.response?.data?.message || 'Não foi possível completar a operação.');
    }
  };

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Novo Agendamento para {selectedDate}</h2>
          <button className="close-button" onClick={handleClose}>×</button>
        </div>
        <form onSubmit={handleSubmit} className="modal-body">
          <div className="form-group-checkbox">
            <input
              type="checkbox"
              id="new-patient-checkbox"
              checked={isNewPatient}
              onChange={(e) => setIsNewPatient(e.target.checked)}
            />
            <label htmlFor="new-patient-checkbox">Cadastrar Novo Paciente</label>
          </div>
          {isNewPatient ? (
            <>
              <div className="form-group"><label htmlFor="new-patient-name">Nome do Novo Paciente</label><input type="text" id="new-patient-name" value={newPatientName} onChange={(e) => setNewPatientName(e.target.value)} required /></div>
              <div className="form-group"><label htmlFor="new-patient-phone">Telefone</label><input type="text" id="new-patient-phone" value={newPatientPhone} onChange={(e) => setNewPatientPhone(e.target.value)} /></div>
              <div className="form-group"><label htmlFor="new-patient-cpf">CPF</label><input type="text" id="new-patient-cpf" value={newPatientCpf} onChange={(e) => setNewPatientCpf(e.target.value)} /></div>
              <div className="form-group"><label htmlFor="new-patient-obs">Observações</label><textarea id="new-patient-obs" value={newPatientObs} onChange={(e) => setNewPatientObs(e.target.value)} rows="3"></textarea></div>
            </>
          ) : (
            <div className="form-group">
              <label htmlFor="paciente">Paciente Existente</label>
              <select id="paciente" value={pacienteId} onChange={(e) => setPacienteId(e.target.value)} required={!isNewPatient}>
                <option value="">Selecione um paciente</option>
                {Array.isArray(patients) && patients.map(patient => (<option key={patient.id} value={patient.id}>{patient.nome}</option>))}
              </select>
            </div>
          )}
          <hr />
          {user && user.cargo !== 'dentista' && (
            <div className="form-group">
                <FormControl fullWidth margin="none" size="small">
                    <InputLabel id="dentist-select-label-modal">Dentista Responsável</InputLabel>
                    <Select
                        labelId="dentist-select-label-modal"
                        value={dentistaId}
                        label="Dentista Responsável"
                        onChange={(e) => setDentistaId(e.target.value)}
                        required
                    >
                        {Array.isArray(dentists) && dentists.map(dentist => (<MenuItem key={dentist.id} value={dentist.id}>{dentist.nome}</MenuItem>))}
                    </Select>
                </FormControl>
            </div>
          )}
          <div className="form-group"><label htmlFor="horario">Horário</label><input type="time" id="horario" value={horario} onChange={(e) => setHorario(e.target.value)} required /></div>
          <div className="form-group"><label htmlFor="procedimento">Procedimento</label><input type="text" id="procedimento" value={procedimento} onChange={(e) => setProcedimento(e.target.value)} placeholder="Ex: Limpeza, Avaliação..."/></div>
          <div className="modal-footer">
            <button type="button" className="button-secondary" onClick={handleClose}>Cancelar</button>
            <button type="submit" className="button-primary">Salvar Agendamento</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NewAppointmentModal;