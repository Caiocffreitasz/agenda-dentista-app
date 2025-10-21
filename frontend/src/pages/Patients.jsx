import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { Paper, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Box, Button, IconButton } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import PatientModal from '../components/PatientModal';

// Define a URL base da API usando a variável de ambiente ou o localhost como padrão
const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const PatientsPage = () => {
  const [patients, setPatients] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState(null);

  const fetchPatients = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
      // --- ALTERAÇÃO AQUI ---
      const response = await axios.get(`${apiUrl}/api/patients`, { headers: { Authorization: `Bearer ${token}` } });
      setPatients(response.data);
    } catch (error) {
      console.error("Erro ao buscar pacientes:", error);
      toast.error("Não foi possível carregar os pacientes.");
    }
  }, []);

  useEffect(() => { fetchPatients(); }, [fetchPatients]);

  const handleOpenModal = (patient = null) => {
    setEditingPatient(patient);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setEditingPatient(null);
    setIsModalOpen(false);
  };

  const handleSavePatient = async (patientData) => {
    const token = localStorage.getItem('token');
    const isEditing = !!patientData.id;
    // --- ALTERAÇÃO AQUI ---
    const url = isEditing ? `${apiUrl}/api/patients/${patientData.id}` : `${apiUrl}/api/patients`;
    const method = isEditing ? 'put' : 'post';

    try {
      await axios[method](url, patientData, { headers: { Authorization: `Bearer ${token}` } });
      toast.success(`Paciente ${isEditing ? 'atualizado' : 'criado'} com sucesso!`);
      fetchPatients();
    } catch (error) {
      console.error("Erro ao salvar paciente:", error);
      toast.error(error.response?.data?.message || "Não foi possível salvar o paciente.");
    } finally {
      handleCloseModal();
    }
  };

  const handleDeletePatient = async (patientId) => {
    if (window.confirm("Tem certeza que deseja apagar este paciente? Todos os seus agendamentos também serão removidos.")) {
      const token = localStorage.getItem('token');
      try {
        // --- ALTERAÇÃO AQUI ---
        await axios.delete(`${apiUrl}/api/patients/${patientId}`, { headers: { Authorization: `Bearer ${token}` } });
        toast.success("Paciente apagado com sucesso!");
        fetchPatients();
      } catch (error) {
        console.error("Erro ao apagar paciente:", error);
        toast.error("Não foi possível apagar o paciente.");
      }
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h4" component="h1">Gestão de Pacientes</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpenModal()}>
          Novo Paciente
        </Button>
      </Box>
      <Paper elevation={3}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 'bold' }}>Nome</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Telefone</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>CPF</TableCell>
                <TableCell sx={{ fontWeight: 'bold', textAlign: 'right' }}>Ações</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {patients.map((patient) => (
                <TableRow key={patient.id} hover>
                  <TableCell>{patient.nome}</TableCell>
                  <TableCell>{patient.telefone || '-'}</TableCell>
                  <TableCell>{patient.cpf || '-'}</TableCell>
                  <TableCell align="right">
                    <IconButton onClick={() => handleOpenModal(patient)} color="primary"><EditIcon /></IconButton>
                    <IconButton onClick={() => handleDeletePatient(patient.id)} color="error"><DeleteIcon /></IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
      <PatientModal open={isModalOpen} onClose={handleCloseModal} patient={editingPatient} onSave={handleSavePatient} />
    </Box>
  );
};

export default PatientsPage;