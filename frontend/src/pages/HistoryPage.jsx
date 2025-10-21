import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Paper, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Box } from '@mui/material';

// Define a URL base da API usando a variável de ambiente ou o localhost como padrão
const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const HistoryPage = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const fetchHistory = async () => {
      if (!token) return;
      try {
        // --- ALTERAÇÃO AQUI ---
        const response = await axios.get(`${apiUrl}/api/historico`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setHistory(response.data);
      } catch (error) {
        console.error("Erro ao buscar histórico:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []); // O array vazio [] garante que a busca aconteça apenas uma vez

  return (
    <Box>
      <Typography variant="h4" component="h1" sx={{ mb: 2 }}>
        Histórico de Atividades
      </Typography>
      <Paper elevation={3}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 'bold' }}>Data e Hora</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Usuário</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Ação</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Descrição</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={4} align="center">Carregando...</TableCell></TableRow>
              ) : history.length > 0 ? (
                history.map((log) => (
                  <TableRow key={log.id} hover>
                    <TableCell>{new Date(log.data_hora).toLocaleString('pt-BR')}</TableCell>
                    <TableCell>{log.usuario_nome || 'Usuário Removido'}</TableCell>
                    <TableCell>{log.acao}</TableCell>
                    <TableCell>{log.descricao}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} align="center">Nenhuma atividade registrada.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
};

export default HistoryPage;