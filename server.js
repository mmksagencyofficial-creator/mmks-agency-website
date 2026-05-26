const express = require('express');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;
const baseDir = path.join(__dirname);
const uploadsDir = path.join(baseDir, 'uploads');
const postersFile = path.join(baseDir, 'posters.json');

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

if (!fs.existsSync(postersFile)) {
  fs.writeFileSync(postersFile, '[]', 'utf8');
}

const storage = multer.diskStorage({
  destination: uploadsDir,
  filename: (req, file, cb) => {
    const timestamp = Date.now();
    const safeName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
    cb(null, `${timestamp}-${safeName}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image uploads are allowed'));
    }
  }
});

app.use(cors());
app.use(express.json());
app.use(express.static(baseDir));
app.use('/uploads', express.static(uploadsDir));

function readPosters() {
  try {
    const raw = fs.readFileSync(postersFile, 'utf8');
    return JSON.parse(raw || '[]');
  } catch (error) {
    return [];
  }
}

function writePosters(posters) {
  fs.writeFileSync(postersFile, JSON.stringify(posters, null, 2), 'utf8');
}

app.get('/api/posters', (req, res) => {
  const posters = readPosters();
  res.json(posters);
});

app.post('/api/upload-poster', upload.single('image'), (req, res) => {
  const { title, description } = req.body;
  const file = req.file;

  if (!title || !file) {
    return res.status(400).json({ message: 'Title and image are required.' });
  }

  const posters = readPosters();
  const poster = {
    id: Date.now(),
    title: title.trim(),
    description: (description || '').trim(),
    image: `/uploads/${file.filename}`,
    uploadDate: new Date().toLocaleDateString(),
    uploadTime: new Date().toLocaleTimeString()
  };

  posters.unshift(poster);
  writePosters(posters);

  res.status(201).json(poster);
});

app.delete('/api/posters/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!id) {
    return res.status(400).json({ message: 'Invalid poster id.' });
  }

  const posters = readPosters();
  const poster = posters.find(p => p.id === id);

  if (!poster) {
    return res.status(404).json({ message: 'Poster not found.' });
  }

  const updated = posters.filter(p => p.id !== id);
  writePosters(updated);

  if (poster.image) {
    const imagePath = path.join(baseDir, poster.image);
    if (fs.existsSync(imagePath)) {
      fs.unlinkSync(imagePath);
    }
  }

  res.json({ success: true });
});

app.listen(PORT, () => {
  console.log(`MMKS server running at http://localhost:${PORT}`);
});
