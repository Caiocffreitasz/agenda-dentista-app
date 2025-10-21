import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { Paper, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Box, Button, IconButton } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import UserModal from '../components/UserModal';

// Define a URL base da API usando a variável de ambiente ou o localhost como padrão
const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const UsersPage = () => {
  const [users, setUsers] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  const fetchUsers = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
      // --- ALTERAÇÃO AQUI ---
      const response = await axios.get(`${apiUrl}/api/users`, { headers: { Authorization: `Bearer ${token}` } });
      setUsers(response.data);
    } catch (error) {
      console.error("Erro ao buscar usuários:", error); // Adicionado console.error para depuração
      toast.error("Você não tem permissão para ver esta página.");
    }
  }, []);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const handleOpenModal = (user = null) => {
    setEditingUser(user);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setEditingUser(null);
    setIsModalOpen(false);
  };

  const handleSaveUser = async (userData) => {
    const token = localStorage.getItem('token');
    const isEditing = !!userData.id;
    // --- ALTERAÇÃO AQUI ---
    const url = isEditing ? `${apiUrl}/api/users/${userData.id}` : `${apiUrl}/api/users/register`;
    const method = isEditing ? 'put' : 'post';
    try {
      await axios[method](url, userData, { headers: { Authorization: `Bearer ${token}` } });
      toast.success(`Usuário ${isEditing ? 'atualizado' : 'criado'} com sucesso!`);
      fetchUsers();
    } catch (error) {
      console.error("Erro ao salvar usuário:", error); // Adicionado console.error
      toast.error(error.response?.data?.message || "Não foi possível salvar o usuário.");
    } finally {
      handleCloseModal();
    }
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm("Tem certeza que deseja apagar este usuário?")) {
      const token = localStorage.getItem('token');
      try {
        // --- ALTERAÇÃO AQUI ---
        await axios.delete(`${apiUrl}/api/users/${userId}`, { headers: { Authorization: `Bearer ${token}` } });
        toast.success("Usuário apagado com sucesso!");
        fetchUsers();
      } catch (error) {
        console.error("Erro ao apagar usuário:", error); // Adicionado console.error
        toast.error("Não foi possível apagar o usuário.");
      }
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h4" component="h1">Gestão de Usuários</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpenModal()}>Novo Usuário</Button>
      </Box>
      <Paper elevation={3}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 'bold' }}>Nome</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>E-mail</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Cargo</TableCell>
                <TableCell sx={{ fontWeight: 'bold', textAlign: 'right' }}>Ações</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user.id} hover>
                  <TableCell>{user.nome}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell style={{ textTransform: 'capitalize' }}>{user.cargo}</TableCell>
                  <TableCell align="right">
                    <IconButton onClick={() => handleOpenModal(user)} color="primary"><EditIcon /></IconButton>
                    <IconButton onClick={() => handleDeleteUser(user.id)} color="error"><DeleteIcon /></IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
      <UserModal open={isModalOpen} onClose={handleCloseModal} user={editingUser} onSave={handleSaveUser} />
    </Box>
  );
};

export default UsersPage;