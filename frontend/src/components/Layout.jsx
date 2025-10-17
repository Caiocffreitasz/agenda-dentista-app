import React, { useState, useEffect } from 'react';
import { Box, Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Toolbar, CssBaseline, Divider, Typography } from '@mui/material';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import PeopleIcon from '@mui/icons-material/People';
import HistoryIcon from '@mui/icons-material/History';
import LogoutIcon from '@mui/icons-material/Logout';
import ManageAccountsIcon from '@mui/icons-material/ManageAccounts'; // Ícone para gestão de usuários
import { useNavigate, Outlet } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';

const drawerWidth = 240;

const Layout = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      const userData = jwtDecode(token);
      setUser(userData);
    }
  }, []);

  const menuItems = [
    { text: 'Agenda', icon: <CalendarMonthIcon />, path: '/' },
    { text: 'Pacientes', icon: <PeopleIcon />, path: '/pacientes' },
    { text: 'Histórico', icon: <HistoryIcon />, path: '/historico' },
  ];

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <Box sx={{ display: 'flex' }}>
      <CssBaseline />
      <Drawer variant="permanent" sx={{ width: drawerWidth, flexShrink: 0, [`& .MuiDrawer-paper`]: { width: drawerWidth, boxSizing: 'border-box' } }}>
        <Toolbar>
          <Typography variant="h6" sx={{ fontFamily: 'Poppins, sans-serif', fontWeight: 700, width: '100%', textAlign: 'center' }}>
            <span style={{ color: '#333' }}>ODONTOLOGIA</span><br /><span style={{ color: '#d4af37' }}>VIDAL</span>
          </Typography>
        </Toolbar>
        <Divider />
        <Box sx={{ overflow: 'auto' }}>
          <List>
            {menuItems.map((item) => (
              <ListItem key={item.text} disablePadding>
                <ListItemButton onClick={() => navigate(item.path)}><ListItemIcon>{item.icon}</ListItemIcon><ListItemText primary={item.text} /></ListItemButton>
              </ListItem>
            ))}
            {/* --- LINK CONDICIONAL PARA O ADMIN --- */}
            {user && user.cargo === 'administrador' && (
              <ListItem disablePadding>
                <ListItemButton onClick={() => navigate('/usuarios')}><ListItemIcon><ManageAccountsIcon /></ListItemIcon><ListItemText primary="Usuários" /></ListItemButton>
              </ListItem>
            )}
          </List>
          <Divider />
          <List>
            <ListItem disablePadding>
              <ListItemButton onClick={handleLogout}><ListItemIcon><LogoutIcon /></ListItemIcon><ListItemText primary="Sair" /></ListItemButton>
            </ListItem>
          </List>
        </Box>
      </Drawer>
      <Box component="main" sx={{ flexGrow: 1, p: 3, backgroundColor: '#f4f6f8', height: '100vh', overflow: 'auto' }}>
        <Toolbar /> 
        <Outlet />
      </Box>
    </Box>
  );
};

export default Layout;