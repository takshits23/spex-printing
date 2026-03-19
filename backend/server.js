require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Models
const Shop = require('./models/Shop');
const PrintJob = require('./models/PrintJob');
const User = require('./models/User');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());

// Auto-create uploads folder for Render
const uploadsPath = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsPath)) {
  fs.mkdirSync(uploadsPath);
  console.log('Created uploads directory');
}

app.use('/uploads', express.static(uploadsPath));

// DB Connection
const MONGO_URI = process.env.MONGODB_URI || 'mongodb+srv://takshitedu_db_user:Sr9nzq5vBnKoHROg@cluster.hi18dan.mongodb.net/?appName=Cluster';
mongoose.connect(MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

// Multer Storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage });

// Real-time connections
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('join', (roomId) => {
    socket.join(roomId);
    console.log(`User ${socket.id} joined room: ${roomId}`);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// --- Auth APIs ---

// User Auth
app.post('/api/user/register', async (req, res) => {
  try {
    const { name, email, password, avatar } = req.body;
    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ error: 'Email already registered' });
    user = new User({ name, email, password, avatar: avatar || '' });
    await user.save();
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/user/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email, password });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Shop Auth
app.post('/api/shop/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    let shop = await Shop.findOne({ email });
    if (shop) return res.status(400).json({ error: 'Email already registered' });
    shop = new Shop({ name, email, password, pricePerPage: 5 });
    await shop.save();
    res.json(shop);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/shop/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const shop = await Shop.findOne({ email, password });
    if (!shop) return res.status(401).json({ error: 'Invalid credentials' });
    res.json(shop);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Shop Update Settings
app.put('/api/shop/:id', async (req, res) => {
  try {
    const updatedShop = await Shop.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updatedShop);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// User Update
app.put('/api/user/:id', async (req, res) => {
  try {
    const updatedUser = await User.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updatedUser);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// User History
app.get('/api/user/:userId/history', async (req, res) => {
  try {
    const jobs = await PrintJob.find({ userId: req.params.userId }).populate('shopId').sort({ createdAt: -1 });
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// APIs
app.get('/shops', async (req, res) => {
  try {
    let shops = await Shop.find();
    res.json(shops);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/shop/:id', async (req, res) => {
  try {
    const shop = await Shop.findById(req.params.id);
    res.json(shop);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/request-print', async (req, res) => {
  try {
    const { userId, shopId, amount, userName, userEmail, userAvatar } = req.body;
    const job = new PrintJob({ userId, shopId, amount, userName: userName || '', userEmail: userEmail || '', userAvatar: userAvatar || '', status: 'REQUESTED' });
    await job.save();

    io.to(shopId.toString()).emit('new-job', job);
    res.json(job);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/accept-job', async (req, res) => {
  try {
    const { jobId } = req.body;
    const job = await PrintJob.findByIdAndUpdate(jobId, { status: 'ACCEPTED' }, { new: true });
    
    io.to(job.userId).emit('job-accepted', job);
    res.json(job);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/reject-job', async (req, res) => {
  try {
    const { jobId } = req.body;
    const job = await PrintJob.findByIdAndDelete(jobId);
    if (job) io.to(job.userId).emit('job-rejected', { jobId });
    res.json({ message: 'Job rejected and deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/upload-file', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      console.error('File Upload Error: No file received in req.file');
      return res.status(400).json({ error: 'No file uploaded' });
    }
    const { jobId, copies, color, paperSize } = req.body;
    const fileUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    console.log(`Document upload success: ${req.file.filename} for job ${jobId}`);
    
    // Calculate amount
    const printJob = await PrintJob.findById(jobId).populate('shopId');
    let colorMultiplier = color === 'Color' ? 3 : 1;
    let basePrice = printJob.shopId?.pricePerPage || 5;
    let amount = Number(copies) * basePrice * colorMultiplier;

    const job = await PrintJob.findByIdAndUpdate(jobId, {
      status: 'UPLOADED',
      fileUrl,
      fileName: req.file.originalname,
      copies,
      color,
      paperSize,
      amount
    }, { new: true });

    io.to(job.shopId.toString()).emit('file-uploaded', job);
    res.json(job);
  } catch (err) {
    console.error('Document upload final error:', err);
    res.status(500).json({ error: err.message });
  }
});

app.post('/payment-done', async (req, res) => {
  try {
    const { jobId, paymentMode } = req.body;
    const otp = Math.floor(1000 + Math.random() * 9000).toString();
    const job = await PrintJob.findByIdAndUpdate(jobId, { status: 'PAYMENT_DONE', paymentMode, otp }, { new: true });

    io.to(job.shopId.toString()).emit('payment-notif', job);
    res.json(job);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/confirm-job', async (req, res) => {
  try {
    const { jobId, otp } = req.body;
    const job = await PrintJob.findById(jobId);
    
    if (job.otp !== otp) {
      return res.status(400).json({ error: 'Invalid OTP' });
    }

    job.status = 'CONFIRMED';
    await job.save();

    io.to(job.userId).emit('job-confirmed', job);
    io.to(job.shopId.toString()).emit('job-confirmed', job);
    // Real-time Print Agent Trigger
    io.to(job.shopId.toString()).emit('PRINT_JOB', job);

    res.json(job);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/complete-job', async (req, res) => {
  try {
    const { jobId } = req.body;
    const job = await PrintJob.findByIdAndUpdate(jobId, { status: 'PRINTED' }, { new: true });
    
    io.to(job.userId).emit('PRINT_COMPLETED', job);
    io.to(job.shopId.toString()).emit('PRINT_COMPLETED', job);

    // Delete file after final printing confirm
    if (job.fileUrl) {
      const filePath = path.join(__dirname, 'uploads', path.basename(job.fileUrl));
      if (fs.existsSync(filePath)) {
        fs.unlink(filePath, (err) => {
           if (err) console.error('Error deleting file:', err);
           else console.log('File deleted after manual completion:', filePath);
        });
      }
    }
    res.json(job);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/jobs/:shopId', async (req, res) => {
  try {
    const jobs = await PrintJob.find({ shopId: req.params.shopId }).sort({ createdAt: -1 });
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/job/:id', async (req, res) => {
  try {
    const job = await PrintJob.findById(req.params.id);
    if (!job) return res.status(404).json({ error: 'Job not found' });
    res.json(job);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/upload-qr', upload.single('qr'), async (req, res) => {
  try {
    if (!req.file) {
      console.error('QR Upload Error: No file received');
      return res.status(400).json({ error: 'No file uploaded' });
    }
    const { shopId } = req.body;
    const qrCodeUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    console.log(`QR Upload success: ${req.file.filename} for shop ${shopId}`);
    const shop = await Shop.findByIdAndUpdate(shopId, { qrCodeUrl }, { new: true });
    res.json(shop);
  } catch (err) {
    console.error('QR Upload final error:', err);
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/user/upload-avatar', upload.single('avatar'), async (req, res) => {
  try {
    if (!req.file) {
      console.error('User Avatar Upload Error: No file received');
      return res.status(400).json({ error: 'No file uploaded' });
    }
    const { userId } = req.body;
    const avatar = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    console.log(`User avatar upload success: ${req.file.filename} for user ${userId}`);
    const user = await User.findByIdAndUpdate(userId, { avatar }, { new: true });
    res.json(user);
  } catch (err) {
    console.error('User Avatar upload final error:', err);
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/shop/upload-avatar', upload.single('avatar'), async (req, res) => {
  try {
    if (!req.file) {
      console.error('Shop Avatar Upload Error: No file received');
      return res.status(400).json({ error: 'No file uploaded' });
    }
    const { shopId } = req.body;
    const avatarUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    console.log(`Shop avatar upload success: ${req.file.filename} for shop ${shopId}`);
    const shop = await Shop.findByIdAndUpdate(shopId, { avatarUrl }, { new: true });
    res.json(shop);
  } catch (err) {
    console.error('Shop Avatar upload final error:', err);
    res.status(500).json({ error: err.message });
  }
});

app.delete('/job/:jobId', async (req, res) => {
  try {
    const job = await PrintJob.findByIdAndDelete(req.params.jobId);
    if (!job) return res.status(404).json({ error: 'Job not found' });
    
    // Also delete any associated file
    if (job.fileUrl) {
      const filePath = path.join(__dirname, 'uploads', path.basename(job.fileUrl));
      if (fs.existsSync(filePath)) {
        fs.unlink(filePath, (err) => {
           if (err) console.error('Error deleting file:', err);
           else console.log('File deleted after job manual delete:', filePath);
        });
      }
    }
    
    io.emit('JOB_DELETED', req.params.jobId);
    res.json({ message: 'Job deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Backend server running on port ${PORT}`);
});
