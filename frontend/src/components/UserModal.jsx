import React, { useState } from 'react';
import { Modal, Box, Typography, TextField, Button, FormControl, InputLabel, Select, MenuItem } from '@mui/material';

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 400,
  bgcolor: 'background.paper',
  boxShadow: 24,
  p: 4,
};

const UserModal = ({ open, onClose, onSave }) => {
  const [formData, setFormData] = useState({ nome: '', email: '', senha: '', cargo: 'secretaria' });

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
        <Typography variant="h6" component="h2">Adicionar Novo Usuário</Typography>
        <TextField margin="normal" required fullWidth name="nome" label="Nome Completo" value={formData.nome} onChange={handleChange} />
        <TextField margin="normal" required fullWidth name="email" label="E-mail" type="email" value={formData.email} onChange={handleChange} />
        <TextField margin="normal" required fullWidth name="senha" label="Senha (mín. 6 caracteres)" type="password" value={formData.senha} onChange={handleChange} />
        <FormControl fullWidth margin="normal">
          <InputLabel id="cargo-label">Cargo</InputLabel>
          <Select labelId="cargo-label" name="cargo" value={formData.cargo} label="Cargo" onChange={handleChange}>
            <MenuItem value="secretaria">Secretária/Recepcionista</MenuItem>
            <MenuItem value="dentista">Dentista</MenuItem>
            <MenuItem value="administrador">Administrador</MenuItem>
          </Select>
        </FormControl>
        <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
          <Button onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="contained">Salvar Usuário</Button>
        </Box>
      </Box>
    </Modal>
  );
};

export default UserModal;