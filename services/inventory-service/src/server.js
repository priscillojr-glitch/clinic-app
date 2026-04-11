require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/database');
const inventoryRoutes = require('./routes/inventory');

const app = express();

connectDB();

app.use(cors());
app.use(express.json());

app.use('/api/inventory', inventoryRoutes);

app.get('/health', (req, res) => {
  res.json({ message: 'Inventory Service is running' });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Internal server error', error: err.message });
});

const PORT = process.env.PORT || 5006;
app.listen(PORT, () => {
  console.log(`Inventory Service running on port ${PORT}`);
});
