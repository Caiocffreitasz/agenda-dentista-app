import React, { useState, useEffect } from 'react';
import './AppointmentModal.css';

const AppointmentModal = ({ isOpen, onClose, eventInfo, onUpdate, onDelete }) => {
  // Novo estado para controlar o valor do seletor de status
  const [newStatus, setNewStatus] = useState('');

  useEffect(() => {
    // Sempre que o modal abrir com um novo evento, atualiza o estado do status
    if (eventInfo) {
      setNewStatus(eventInfo.event.extendedProps.status);
    }
  }, [eventInfo]);

  if (!isOpen || !eventInfo) {
    return null;
  }

  const { event, patient } = eventInfo;
  const dataHora = new Date(event.start).toLocaleString('pt-BR');

  const handleUpdate = () => {
    const updatedData = {
      // Precisamos enviar todos os dados, mesmo os que não mudaram
      data_hora: event.startStr.slice(0, 19).replace('T', ' '), // Formato 'YYYY-MM-DD HH:MM:SS'
      procedimento: event.extendedProps.procedimento,
      status: newStatus,
    };
    onUpdate(event.id, updatedData);
  };

  const handleDelete = () => {
    onDelete(event.id);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Detalhes da Consulta</h2>
          <button className="close-button" onClick={onClose}>×</button>
        </div>
        <div className="modal-body">
          {/* ... (a parte de cima do modal com os dados do paciente continua a mesma) ... */}
          <h4>Dados do Paciente</h4>
          <p><strong>Nome:</strong> {patient.nome}</p>
          <p><strong>Telefone:</strong> {patient.telefone || 'Não informado'}</p>
          <p><strong>CPF:</strong> {patient.cpf || 'Não informado'}</p>
          <p><strong>Observações:</strong> {patient.observacoes || 'Nenhuma'}</p>
          <hr />
          <h4>Dados do Agendamento</h4>
          <p><strong>Data e Hora:</strong> {dataHora}</p>
          <p><strong>Procedimento:</strong> {event.extendedProps.procedimento || 'Consulta'}</p>
          <div className="form-group">
            <label htmlFor="status"><strong>Status:</strong></label>
            <select id="status" value={newStatus} onChange={(e) => setNewStatus(e.target.value)}>
              <option value="agendado">Agendado</option>
              <option value="confirmado">Confirmado</option>
              <option value="cancelada">Cancelada</option>
              <option value="nao_compareceu">Não Compareceu</option>
              <option value="realizada">Realizada</option>
            </select>
          </div>
        </div>
        
        {/* --- NOVO RODAPÉ COM OS BOTÕES DE AÇÃO --- */}
        <div className="modal-footer">
            <button type="button" className="button-delete" onClick={handleDelete}>Apagar Consulta</button>
            <button type="button" className="button-primary" onClick={handleUpdate}>Salvar Alterações</button>
        </div>

      </div>
    </div>
  );
};

export default AppointmentModal;