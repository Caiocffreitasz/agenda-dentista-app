import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom'; // Link não é usado, mas mantive por segurança
import { jwtDecode } from 'jwt-decode';
import { Container, Box, TextField, Button, Typography, Alert, Avatar } from '@mui/material';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';

// Define a URL base da API usando a variável de ambiente ou o localhost como padrão
const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    // Se já existir um token, redireciona para o dashboard
    if (localStorage.getItem('token')) {
      navigate('/');
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      // --- ALTERAÇÃO AQUI ---
      // Usa a variável apiUrl em vez do endereço fixo
      const response = await axios.post(`${apiUrl}/api/users/login`, {
        email: email,
        senha: password
      });
      // ----------------------

      const { token } = response.data;
      localStorage.setItem('token', token);
      const userDecoded = jwtDecode(token);
      localStorage.setItem('user', JSON.stringify(userDecoded));

      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Erro ao fazer login.');
    }
  };

  return (
    <Container component="main" maxWidth="xs">
      <Box sx={{
        marginTop: 8,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}>
        
        <Typography component="h1" variant="h4" sx={{ fontFamily: 'Poppins, sans-serif', fontWeight: 700, mb: 2 }}>
          <span style={{ color: '#333' }}>ODONTOLOGIA</span>{' '}
          <span style={{ color: '#d4af37' }}>VIDAL</span>
        </Typography>
        
        <Avatar sx={{ m: 1, bgcolor: 'secondary.main' }}>
          <LockOutlinedIcon />
        </Avatar>
        <Typography component="h1" variant="h5">
          Entrar
        </Typography>
        
        <Box component="form" onSubmit={handleSubmit} sx={{ mt: 1 }}>
          <TextField 
            margin="normal" 
            required 
            fullWidth 
            id="email" 
            label="Endereço de E-mail" 
            name="email" 
            autoComplete="email" 
            autoFocus 
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
          />
          <TextField 
            margin="normal" 
            required 
            fullWidth 
            name="password" 
            label="Senha" 
            type="password" 
            id="password" 
            autoComplete="current-password" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
          />
          
          {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
          
          <Button 
            type="submit" 
            fullWidth 
            variant="contained" 
            sx={{ mt: 3, mb: 2 }}
          >
            Entrar
          </Button>
          
          {/* O link de registro foi removido daqui */}

        </Box>
      </Box>
    </Container>
  );
};

export default Login;