const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const LOG_FILE = path.join(__dirname, 'keylog.txt');

app.use(cors()); // Allow requests from your HTML file
app.use(express.json());

// POST /log — receive keystroke data
app.post('/log', (req, res) => {
  const { timestamp, key, fullText, wpm, keyCount, elapsed } = req.body;

  const line = `[${timestamp}] key="${key}" text="${fullText}" wpm=${wpm} keys=${keyCount} elapsed=${elapsed}s\n`;

  // Append to log file
  fs.appendFile(LOG_FILE, line, (err) => {
    if (err) {
      console.error('Failed to write log:', err);
      return res.status(500).json({ error: 'Write failed' });
    }
    console.log(line.trim());
    res.json({ ok: true });
  });
});

// GET /logs — view all logs in browser
app.get('/logs', (req, res) => {
  if (!fs.existsSync(LOG_FILE)) {
    return res.send('No logs yet.');
  }
  const content = fs.readFileSync(LOG_FILE, 'utf8');
  res.setHeader('Content-Type', 'text/plain');
  res.send(content);
});

// GET /logs/clear — clear all logs
app.get('/logs/clear', (req, res) => {
  fs.writeFileSync(LOG_FILE, '');
  res.send('Logs cleared.');
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`✅ KeyFlow server running on port ${PORT}`);
  console.log(`📄 Logs saved to: ${LOG_FILE}`);
  console.log(`🌐 View logs at: http://YOUR_VPS_IP:${PORT}/logs`);
});
