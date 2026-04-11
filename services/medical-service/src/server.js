require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/database');
const medicalRecordRoutes = require('./routes/medicalRecords');
const prescriptionRoutes = require('./routes/prescriptions');
const labResultRoutes = require('./routes/labResults');
const notificationRoutes = require('./routes/notifications');
const auditLogRoutes = require('./routes/auditLogs');

const app = express();

connectDB();

app.use(cors());
app.use(express.json());

app.use('/api/medical-records', medicalRecordRoutes);
app.use('/api/prescriptions', prescriptionRoutes);
app.use('/api/lab-results', labResultRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/audit-logs', auditLogRoutes);

app.get('/health', (req, res) => {
  res.json({ message: 'Medical Service is running' });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Internal server error', error: err.message });
});

const PORT = process.env.PORT || 5005;
app.listen(PORT, () => {
  console.log(`Medical Service running on port ${PORT}`);
});
