const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const userRoutes = require('./routes/userRoutes');
const patientRoutes = require('./routes/patientRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');
const logRoutes = require('./routes/logRoutes');

dotenv.config();
const app = express();
const PORT = process.env.PORT || 3001; // Render usa a variável PORT

// --- CONFIGURAÇÃO EXPLÍCITA DO CORS ---
const corsOptions = {
  // 👇 SUBSTITUA PELA URL EXATA DO SEU SITE NA VERCEL 👇
  origin:'https://agenda-dentista-hr1m146wd-caios-projects-17d3d6d0.vercel.app/login', 
  optionsSuccessStatus: 200 
};
app.use(cors(corsOptions));
// -------------------------------------

app.use(express.json());

app.use('/api/users', userRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/historico', logRoutes);

// O Render espera que o servidor escute na porta definida por ele
app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});