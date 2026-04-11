require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/database');
const appointmentRoutes = require('./routes/appointments');
const scheduleRoutes = require('./routes/schedules');

const app = express();

connectDB();

app.use(cors());
app.use(express.json());

app.use('/api/appointments', appointmentRoutes);
app.use('/api/schedules', scheduleRoutes);

app.get('/health', (req, res) => {
  res.json({ message: 'Appointment Service is running' });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Internal server error', error: err.message });
});

const PORT = process.env.PORT || 5003;
app.listen(PORT, () => {
  console.log(`Appointment Service running on port ${PORT}`);
});
