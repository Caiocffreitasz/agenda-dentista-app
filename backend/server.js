const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const userRoutes = require('./routes/userRoutes');
const patientRoutes = require('./routes/patientRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');
const logRoutes = require('./routes/logRoutes');

dotenv.config();
const app = express();
const PORT = process.env.PORT || 3001;

// --- CONFIGURAÇÃO EXPLÍCITA DO CORS ---
const corsOptions = {
  // Substitua pela URL exata do seu frontend na Vercel
  origin: 'https://agenda-dentista-5aburih6z-caios-projects-17d3d6d0.vercel.app', 
  optionsSuccessStatus: 200 // Para compatibilidade com navegadores mais antigos
};
app.use(cors(corsOptions));
// -------------------------------------

app.use(express.json());

app.use('/api/users', userRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/historico', logRoutes);

app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});