require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const dataService = require('./services/dataService');
const apiRoutes = require('./route/dataimportroute');

const app = express();
const port = 3000;

// Enable CORS for frontend interaction
const allowedOrigins = [
  'https://mantra-change.vercel.app',
  'http://localhost:5173',
  'http://localhost:3000'
];

if (process.env.FRONTEND_URL) {
  allowedOrigins.push(process.env.FRONTEND_URL.replace(/\/$/, ''));
}

app.use(cors({
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    
    // Check if origin is in the allowed list or is localhost
    if (allowedOrigins.includes(origin) || origin.startsWith('http://localhost:')) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));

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