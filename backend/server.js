require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const dataService = require('./services/dataService');
const apiRoutes = require('./route/dataimportroute');

const app = express();
const port = 3000;

// Enable CORS for frontend interaction
app.use(cors());

// Serve static images from 03_Grant_Reporting_Evidence/images under /images
app.use('/images', express.static(path.join(__dirname, '../../03_Grant_Reporting_Evidence/images')));

// API routes
app.use('/api', apiRoutes);

// Root path confirmation
app.get('/', (req, res) => {
  res.send('Mantra4Change PBL Program Intelligence Backend is running.');
});

// Startup data loading and listening
const startServer = async () => {
  console.log("Loading datasets...");
  await dataService.loadData();
  
  app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
  });
};

startServer();