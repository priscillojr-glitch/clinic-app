const express = require('express');
const { apiCall } = require('../utils/apiClient');

const router = express.Router();

const PATIENT_SERVICE = process.env.PATIENT_SERVICE_URL;

router.get('/', async (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  const result = await apiCall('GET', `${PATIENT_SERVICE}/api/patients`, null, token);
  
  if (result.success) {
    return res.json(result.data);
  }
  
  res.status(result.status).json({ message: result.error });
});

router.get('/:id', async (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  const result = await apiCall('GET', `${PATIENT_SERVICE}/api/patients/${req.params.id}`, null, token);
  
  if (result.success) {
    return res.json(result.data);
  }
  
  res.status(result.status).json({ message: result.error });
});

router.post('/', async (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  const result = await apiCall('POST', `${PATIENT_SERVICE}/api/patients`, req.body, token);
  
  if (result.success) {
    return res.status(201).json(result.data);
  }
  
  res.status(result.status).json({ message: result.error });
});

router.put('/:id', async (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  const result = await apiCall('PUT', `${PATIENT_SERVICE}/api/patients/${req.params.id}`, req.body, token);
  
  if (result.success) {
    return res.json(result.data);
  }
  
  res.status(result.status).json({ message: result.error });
});

router.delete('/:id', async (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  const result = await apiCall('DELETE', `${PATIENT_SERVICE}/api/patients/${req.params.id}`, null, token);
  
  if (result.success) {
    return res.json(result.data);
  }
  
  res.status(result.status).json({ message: result.error });
});

module.exports = router;
