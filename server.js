const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const multer = require('multer');
require('dotenv').config();

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from the 'public' folder
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads'))); // Serve uploaded files

// MongoDB Connection
mongoose.connect('mongodb://localhost:27017/skillshare', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log("MongoDB connected"))
.catch(err => console.log("MongoDB connection error: ", err));

// Define a schema and model for skills
const skillSchema = new mongoose.Schema({
  title: String,
  description: String,
  category: String,
  filePath: String,
});
const Skill = mongoose.model('Skill', skillSchema);

// Configure Multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/'); // Save files in the 'uploads' directory
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname)); // Unique filename
  }
});
const upload = multer({ storage });

// Handle skill submission
app.post('/api/skills', upload.single('skillFile'), async (req, res) => {
  try {
    const { title, description, category } = req.body;
    const filePath = req.file ? `/uploads/${req.file.filename}` : null;

    const skill = new Skill({ title, description, category, filePath });
    await skill.save();

    res.status(201).send({ message: 'Skill posted successfully', skill });
  } catch (err) {
    res.status(500).send({ message: 'Error posting skill', error: err.message });
  }
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));