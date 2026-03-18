import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import axios from 'axios';
import dotenv from 'dotenv';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json({ limit: '10mb' }));
// Remplace tes lignes en dur par :
const PORT = process.env.PORT || 5000;
const AI_URL = process.env.AI_URL || "http://localhost:8000";
const MONGODB_URI = process.env.MONGODB_URI || "";

// --- CONFIGURATION MONGODB ---
mongoose.connect(MONGODB_URI)
  .then(() => console.log('✅ Connecté à MongoDB'))
  .catch(err => console.error('❌ Erreur MongoDB:', err));
// --- MODÈLES NOSQL ---
const UserSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  role: { type: String, enum: ['STUDENT', 'ADMIN'], default: 'STUDENT' },
  interests: { type: [String], default: [] },
  favorites: { type: [String], default: [] },
  avatar: String,
  active: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

const CourseSchema = new mongoose.Schema({
  title: String,
  description: String,
  type: { type: String, enum: ['COURSE', 'VIDEO', 'EXERCISE', 'PDF'] },
  category: String,
  author: String,
  thumbnail: String,
  url: String,
  stats: {
    views: { type: Number, default: 0 },
    downloads: { type: Number, default: 0 },
    shares: { type: Number, default: 0 }
  },
  embedding: { type: [Number], default: [] },
  createdAt: { type: Date, default: Date.now }
});

const NotificationSchema = new mongoose.Schema({
  userId: String,
  title: String,
  message: String,
  type: { type: String, enum: ['AI', 'SYSTEM'], default: 'SYSTEM' },
  read: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', UserSchema);
const Course = mongoose.model('Course', CourseSchema);
const Notification = mongoose.model('Notification', NotificationSchema);

// 1. Créer le dossier 'uploads' s'il n'existe pas
const uploadDir = 'uploads';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

// 2. Configurer Multer pour garder le nom d'origine et l'extension
const storage = multer.diskStorage({
  destination: (req, file, cb) => { cb(null, 'uploads/'); },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage, limits: {fileSize: 100 * 1024 * 1024} });
app.use('/uploads', express.static('uploads'));


// --- ENDPOINTS AUTH ---
app.post('/api/auth/login', async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (user) res.json(user);
    else res.status(404).json({ message: 'Utilisateur non trouvé' });
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

app.post('/api/auth/signup', async (req, res) => {
  try {
    const existing = await User.findOne({ email: req.body.email });
    if (existing) return res.status(400).json({ message: 'Email déjà utilisé' });
    const newUser = new User(req.body);
    await newUser.save();
    res.status(201).json(newUser);
  } catch (err) {
    res.status(500).json({ message: 'Erreur lors de la création du compte' });
  }
});

// --- ENDPOINTS USERS ---
app.get('/api/users', async (req, res) => {
  const users = await User.find();
  res.json(users);
});

app.put('/api/users/:id', async (req, res) => {
  try {
    const updated = await User.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: 'Erreur mise à jour utilisateur' });
  }
});
app.delete('/api/users/:id', async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "Utilisateur supprimé" });
  } catch (err) {
    res.status(500).send(err);
  }
});


// --- ENDPOINTS COURSES ---
app.get('/api/courses', async (req, res) => {
  try {
    const search = req.query.search as string;
    let query = {};
    if (search) {
      query = { $or: [{ title: { $regex: search, $options: 'i' } }, { category: { $regex: search, $options: 'i' } }] };
    }
    const courses = await Course.find(query).sort({ createdAt: -1 });
    res.json(courses);
  } catch (err) {
    res.status(500).json({ message: 'Erreur récupération cours' });
  }
});
// Route pour modifier un cours
app.put('/api/courses/:id', upload.single('file'), async (req, res) => {
  try {
    const { title, description, category, author, type } = req.body;
    let updateData: any = { title, description, category, author, type };

    // 1. Si un nouveau fichier est téléchargé, on met à jour l'URL
    if (req.file) {
      updateData.url = `http://localhost:5000/uploads/${req.file.filename}`;
    }

    // 2. Si le titre ou la description a changé, on recalcule l'IA Embedding
    const aiRes = await axios.post(`${AI_URL}/get-embedding`, {
      text: `${title} ${description}`
    });
    updateData.embedding = aiRes.data.embedding;

    // 3. Mise à jour dans MongoDB
    const updatedCourse = await Course.findByIdAndUpdate(
      req.params.id, 
      updateData, 
      { new: true } // Renvoie l'objet modifié
    );

    res.json(updatedCourse);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur lors de la modification" });
  }
});

app.get('/api/courses/:id', async (req, res) => {
    try {
      const course = await Course.findById(req.params.id);
      if (!course) return res.status(404).json({ message: "Cours non trouvé" });
      res.json(course);
    } catch (err) {
      res.status(500).json({ message: "Erreur serveur" });
    }
});

app.post('/api/courses', upload.single('file'), async (req, res) => {
  try {
    const { title, description, category, author, type } = req.body;
    
    // L'URL réelle du fichier sur ton serveur
    const fileUrl = `http://localhost:5000/uploads/${req.file?.filename}`;

    // Appeler l'IA pour l'embedding
    const aiRes = await axios.post(`${AI_URL}/get-embedding`, {
      text: `${title} ${description}`
    });

    const newCourse = new Course({
      title,
      description,
      category,
      author,
      type,
      url: fileUrl, // On enregistre la VRAIE URL ici
      thumbnail: "https://picsum.photos/seed/edu/400/250",
      embedding: aiRes.data.embedding
    });

    await newCourse.save();
    res.json(newCourse);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur upload et indexation IA" });
  }
});

// --- IA & RECOMMANDATIONS ---
app.get('/api/recommendations/:userId', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) return res.status(404).send();

    const allCourses = await Course.find().lean();

    // --- CONSTRUCTION DE LA REQUÊTE INTELLIGENTE ---
    // On mélange : Intérêts de base + Intérêts appris par le temps passé
    // On peut aussi donner plus de poids aux derniers intérêts ajoutés
    const smartQuery = user.interests.length > 0 
      ? user.interests.join(', ') 
      : "Informatique générale";

    const aiRes = await axios.post(`${AI_URL}/process-recommendation`, {
      userId: user._id.toString(),
      user_query: smartQuery, // L'IA cherchera les cours proches de TOUT cela
      courses: allCourses
    });

    res.json(aiRes.data);
  } catch (err) {
    res.status(500).json({ ai_message: "Moteur IA indisponible", recommendations: [] });
  }
});

// --- TRACKING COMPORTEMENTAL ---
app.post('/api/users/track-interest', async (req, res) => {
  try {
    const { userId, category, timeSpent } = req.body;
    const user = await User.findById(userId);
    if (user && timeSpent > 30) {
      if (!user.interests.includes(category)) {
        user.interests.push(category);
        await user.save();
        const notif = new Notification({
          userId: user._id,
          title: "Nouvel intérêt détecté ! ✨",
          message: `Vous semblez apprécier ${category}. L'IA a mis à jour vos recommandations.`,
          type: 'AI'
        });
        await notif.save();
      }
    }
    res.status(200).send();
  } catch (err) {
    res.status(500).send();
  }
});

// --- FAVORIS ---
app.post('/api/courses/:id/favorite', async (req, res) => {
  try {
    const { userId } = req.body;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });
    const courseId = req.params.id;
    const index = user.favorites.indexOf(courseId);
    if (index > -1) user.favorites.splice(index, 1);
    else user.favorites.push(courseId);
    await user.save();
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Error toggling favorite' });
  }
});

// --- STATS ADMIN ---
app.get('/api/admin/stats', async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ active: true });
    const totalCourses = await Course.countDocuments();
    const agg = await Course.aggregate([
      { $group: { 
          _id: null, 
          views: { $sum: "$stats.views" },
          downloads: { $sum: "$stats.downloads" },
          shares: { $sum: "$stats.shares" }
      }}
    ]);
    res.json({
      users: { total: totalUsers, active: activeUsers, inactive: totalUsers - activeUsers },
      courses: { total: totalCourses },
      engagement: agg[0] || { views: 0, downloads: 0, shares: 0 }
    });
  } catch (err) {
    res.status(500).json({ message: "Erreur stats" });
  }
});
// Endpoint pour supprimer un cours par son ID
app.delete('/api/courses/:id', async (req, res) => {
  try {
    const deletedCourse = await Course.findByIdAndDelete(req.params.id);
    if (!deletedCourse) {
      return res.status(404).json({ message: "Cours non trouvé" });
    }
    res.json({ message: "Cours supprimé avec succès" });
  } catch (err) {
    res.status(500).json({ message: "Erreur lors de la suppression" });
  }
});

app.patch('/api/courses/:id/stats', async (req, res) => {
  try {
    const { action } = req.body;
    const updateField = `stats.${action}`;
    const updatedCourse = await Course.findByIdAndUpdate(
      req.params.id,
      { $inc: { [updateField]: 1 } },
      { new: true }
    );
    res.json(updatedCourse);
  } catch (err) {
    res.status(500).json({ message: "Erreur stats update" });
  }
});

app.get('/api/notifications/:userId', async (req, res) => {
  try {
    const notifs = await Notification.find({ userId: req.params.userId }).sort({ createdAt: -1 });
    res.json(notifs);
  } catch (err) {
    res.status(500).json({ message: "Erreur notifications" });
  }
});


app.listen(PORT, () => {
  console.log(`🚀 Serveur backend EduSmart sur http://localhost:${PORT}`);
});