const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3001;
const JWT_SECRET = 'tagalong-secret-key-change-in-production';
const DB_PATH = path.join(__dirname, 'db.json');

app.use(cors());
app.use(express.json());

// --- Simple JSON file DB ---

function readDb() {
  if (!fs.existsSync(DB_PATH)) {
    const initial = { users: [], outings: [] };
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2));
    return initial;
  }
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
}

function writeDb(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

// --- Auth middleware ---

function requireAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header) return res.status(401).json({ error: 'No token' });
  const token = header.replace('Bearer ', '');
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
}

// --- Auth routes ---

app.post('/api/auth/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password)
    return res.status(400).json({ error: 'All fields required' });

  const db = readDb();
  if (db.users.find(u => u.email === email))
    return res.status(400).json({ error: 'Email already in use' });

  const hashed = await bcrypt.hash(password, 10);
  const user = { id: uuidv4(), name, email, password: hashed, bio: '', createdAt: new Date().toISOString() };
  db.users.push(user);
  writeDb(db);

  const token = jwt.sign({ id: user.id, name: user.name, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id: user.id, name: user.name, email: user.email, bio: user.bio } });
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  const db = readDb();
  const user = db.users.find(u => u.email === email);
  if (!user) return res.status(400).json({ error: 'Invalid credentials' });

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(400).json({ error: 'Invalid credentials' });

  const token = jwt.sign({ id: user.id, name: user.name, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id: user.id, name: user.name, email: user.email, bio: user.bio } });
});

// --- User routes ---

app.get('/api/users/me', requireAuth, (req, res) => {
  const db = readDb();
  const user = db.users.find(u => u.id === req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json({ id: user.id, name: user.name, email: user.email, bio: user.bio });
});

app.put('/api/users/me', requireAuth, (req, res) => {
  const { name, bio } = req.body;
  const db = readDb();
  const user = db.users.find(u => u.id === req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  if (name) user.name = name;
  if (bio !== undefined) user.bio = bio;
  writeDb(db);
  res.json({ id: user.id, name: user.name, email: user.email, bio: user.bio });
});

// --- Outing routes ---

const CATEGORIES = ['Restaurant', 'Cafe', 'Bar', 'Park', 'Museum', 'Movie', 'Concert', 'Sports', 'Other'];

app.get('/api/outings', (req, res) => {
  const db = readDb();
  const { category, search } = req.query;
  let outings = db.outings.filter(o => new Date(o.date) >= new Date());
  if (category && category !== 'All') outings = outings.filter(o => o.category === category);
  if (search) {
    const q = search.toLowerCase();
    outings = outings.filter(o =>
      o.title.toLowerCase().includes(q) ||
      o.location.toLowerCase().includes(q) ||
      o.description.toLowerCase().includes(q)
    );
  }
  outings.sort((a, b) => new Date(a.date) - new Date(b.date));
  res.json(outings);
});

app.post('/api/outings', requireAuth, (req, res) => {
  const { title, description, location, date, category, maxAttendees } = req.body;
  if (!title || !location || !date || !category)
    return res.status(400).json({ error: 'title, location, date, and category are required' });

  const db = readDb();
  const host = db.users.find(u => u.id === req.user.id);
  const outing = {
    id: uuidv4(),
    title,
    description: description || '',
    location,
    date,
    category,
    maxAttendees: maxAttendees ? parseInt(maxAttendees) : null,
    hostId: req.user.id,
    hostName: host?.name || req.user.name,
    attendees: [req.user.id],
    createdAt: new Date().toISOString(),
  };
  db.outings.push(outing);
  writeDb(db);
  res.status(201).json(outing);
});

app.get('/api/outings/:id', (req, res) => {
  const db = readDb();
  const outing = db.outings.find(o => o.id === req.params.id);
  if (!outing) return res.status(404).json({ error: 'Outing not found' });

  const attendeeDetails = outing.attendees.map(uid => {
    const u = db.users.find(u => u.id === uid);
    return u ? { id: u.id, name: u.name } : null;
  }).filter(Boolean);

  res.json({ ...outing, attendeeDetails });
});

app.post('/api/outings/:id/rsvp', requireAuth, (req, res) => {
  const db = readDb();
  const outing = db.outings.find(o => o.id === req.params.id);
  if (!outing) return res.status(404).json({ error: 'Outing not found' });
  if (outing.attendees.includes(req.user.id))
    return res.status(400).json({ error: 'Already joined' });
  if (outing.maxAttendees && outing.attendees.length >= outing.maxAttendees)
    return res.status(400).json({ error: 'Outing is full' });

  outing.attendees.push(req.user.id);
  writeDb(db);
  res.json(outing);
});

app.delete('/api/outings/:id/rsvp', requireAuth, (req, res) => {
  const db = readDb();
  const outing = db.outings.find(o => o.id === req.params.id);
  if (!outing) return res.status(404).json({ error: 'Outing not found' });
  if (outing.hostId === req.user.id)
    return res.status(400).json({ error: 'Host cannot leave their own outing' });

  outing.attendees = outing.attendees.filter(id => id !== req.user.id);
  writeDb(db);
  res.json(outing);
});

app.get('/api/outings/user/hosting', requireAuth, (req, res) => {
  const db = readDb();
  res.json(db.outings.filter(o => o.hostId === req.user.id));
});

app.get('/api/outings/user/joined', requireAuth, (req, res) => {
  const db = readDb();
  res.json(db.outings.filter(o => o.attendees.includes(req.user.id) && o.hostId !== req.user.id));
});

app.listen(PORT, () => console.log(`TagAlong server running on http://localhost:${PORT}`));
