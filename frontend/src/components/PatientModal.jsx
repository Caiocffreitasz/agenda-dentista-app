import React, { useState, useEffect } from 'react';
import { Modal, Box, Typography, TextField, Button } from '@mui/material';

// Estilo para o modal (centralizado)
const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 400,
  bgcolor: 'background.paper',
  border: '2px solid #000',
  boxShadow: 24,
  p: 4,
};

const PatientModal = ({ open, onClose, patient, onSave }) => {
  const [formData, setFormData] = useState({ nome: '', telefone: '', cpf: '', observacoes: '' });

  useEffect(() => {
    // Se estivermos editando um paciente, preenche o formulário com os dados dele
    if (patient) {
      setFormData(patient);
    } else {
      // Se for para criar um novo, limpa o formulário
      setFormData({ nome: '', telefone: '', cpf: '', observacoes: '' });
    }
  }, [patient, open]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <Modal open={open} onClose={onClose}>
      <Box sx={style} component="form" onSubmit={handleSubmit}>
        <Typography variant="h6" component="h2">
          {patient ? 'Editar Paciente' : 'Adicionar Novo Paciente'}
        </Typography>
        <TextField margin="normal" required fullWidth name="nome" label="Nome Completo" value={formData.nome} onChange={handleChange} />
        <TextField margin="normal" fullWidth name="telefone" label="Telefone" value={formData.telefone} onChange={handleChange} />
        <TextField margin="normal" fullWidth name="cpf" label="CPF" value={formData.cpf} onChange={handleChange} />
        <TextField margin="normal" fullWidth multiline rows={3} name="observacoes" label="Observações" value={formData.observacoes} onChange={handleChange} />
        <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
          <Button onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="contained">Salvar</Button>
        </Box>
      </Box>
    </Modal>
  );
};

export default PatientModal;