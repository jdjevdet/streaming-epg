const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const EPG_FILE = path.join(__dirname, 'streaming-epg.xml');
const AUTH_TOKEN = process.env.AUTH_TOKEN || 'mytoken123';

// Serve the EPG XML file
app.get('/epg.xml', (req, res) => {
  if (fs.existsSync(EPG_FILE)) {
    res.setHeader('Content-Type', 'application/xml');
    res.sendFile(EPG_FILE);
  } else {
    // Serve an empty valid XMLTV file if nothing has been uploaded yet
    res.setHeader('Content-Type', 'application/xml');
    res.send(`<?xml version="1.0" encoding="UTF-8"?>\n<tv generator-info-name="StreamingEPG"></tv>`);
  }
});

// Receive and save a new EPG XML file from the local tool
app.post('/upload', express.text({ type: 'application/xml', limit: '10mb' }), (req, res) => {
  const token = req.headers['x-auth-token'];
  if (token !== AUTH_TOKEN) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  if (!req.body) {
    return res.status(400).json({ error: 'No XML body received' });
  }
  fs.writeFileSync(EPG_FILE, req.body, 'utf8');
  console.log(`[${new Date().toISOString()}] EPG updated successfully.`);
  res.json({ success: true, message: 'EPG updated successfully' });
});

app.get('/', (req, res) => {
  res.send('Streaming EPG server is running. Access your EPG at /epg.xml');
});

app.listen(PORT, () => {
  console.log(`Streaming EPG server running on port ${PORT}`);
});