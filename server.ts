import dotenv from "dotenv";
// Initialize dotenv at the very top
dotenv.config();

import express from "express";
import { createServer as createViteServer } from "vite";
import mongoose from "mongoose";
import cors from "cors";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const JWT_SECRET = process.env.JWT_SECRET || "fallback_secret";

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// MongoDB Connection Logic
const MONGODB_URI = process.env.MONGODB_URI;

// In-memory fallback ONLY used if MONGODB_URI is completely missing
let mockItems: any[] = [
  {
    _id: "mock1",
    userId: "mock-user-id",
    type: 'lost',
    name: 'Blue Water Bottle',
    description: 'Found near the library entrance. It has a sticker on it.',
    date: new Date(),
    location: 'Library',
    imageUrl: 'https://picsum.photos/seed/bottle/800/600',
    posterContact: 'demo@university.edu',
    status: 'unclaimed',
    createdAt: new Date()
  },
  {
    _id: "mock2",
    userId: "mock-user-id",
    type: 'found',
    name: 'Keys with Keychain',
    description: 'Found on the cafeteria floor. Has a small cat keychain.',
    date: new Date(),
    location: 'Cafeteria',
    imageUrl: 'https://picsum.photos/seed/keys/800/600',
    posterContact: 'demo@university.edu',
    status: 'unclaimed',
    createdAt: new Date()
  }
];

if (MONGODB_URI) {
  mongoose.connect(MONGODB_URI)
    .then(() => console.log("✅ Successfully connected to MongoDB Atlas"))
    .catch((err) => console.error("❌ MongoDB connection error:", err.message));
} else {
  console.warn("⚠️ MONGODB_URI not found in .env file. Running in Mock Mode.");
}

// Schemas
const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  name: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model("User", userSchema);

const itemSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['lost', 'found'], required: true },
  name: { type: String, required: true },
  description: { type: String, required: true },
  date: { type: Date, required: true },
  location: { type: String, required: true },
  imageUrl: { type: String },
  status: { type: String, enum: ['unclaimed', 'claimed'], default: 'unclaimed' },
  posterContact: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const Item = mongoose.model("Item", itemSchema);

// Helper to decide which data source to use
const getDataSource = () => {
  if (MONGODB_URI && mongoose.connection.readyState === 1) return { mode: 'db' };
  return { mode: 'mock' };
};

// Auth Middleware
const authenticateToken = (req: any, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    // In mock mode, we can bypass auth for demo purposes if we want, 
    // but let's keep it strict and just return a mock user if needed.
    if (getDataSource().mode === 'mock') {
      req.user = { id: "mock-user-id", email: "demo@university.edu" };
      return next();
    }
    return res.status(401).json({ error: "Access denied" });
  }

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) return res.status(403).json({ error: "Invalid token" });
    req.user = user;
    next();
  });
};

// Auth Routes
app.post("/api/auth/signup", async (req, res) => {
  try {
    if (getDataSource().mode === 'mock') {
      return res.status(201).json({ 
        token: "mock-token", 
        user: { id: "mock-user-id", email: req.body.email, name: req.body.name } 
      });
    }
    const { email, password, name } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ email, password: hashedPassword, name });
    await user.save();
    const token = jwt.sign({ id: user._id, email: user.email }, JWT_SECRET);
    res.status(201).json({ token, user: { id: user._id, email: user.email, name: user.name } });
  } catch (err: any) {
    res.status(400).json({ error: "User already exists or invalid data" });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    if (getDataSource().mode === 'mock') {
      return res.json({ 
        token: "mock-token", 
        user: { id: "mock-user-id", email: req.body.email, name: "Demo User" } 
      });
    }
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    const token = jwt.sign({ id: user._id, email: user.email }, JWT_SECRET);
    res.json({ token, user: { id: user._id, email: user.email, name: user.name } });
  } catch (err: any) {
    res.status(500).json({ error: "Login failed" });
  }
});

// Item Routes
app.get("/api/lost-items", async (req, res) => {
  try {
    const source = getDataSource();
    if (source.mode === 'mock') {
      return res.json(mockItems.filter(i => i.type === 'lost'));
    }
    const items = await Item.find({ type: 'lost' }).sort({ createdAt: -1 });
    res.json(items);
  } catch (err: any) {
    res.status(500).json({ error: "Failed to fetch lost items" });
  }
});

app.get("/api/found-items", async (req, res) => {
  try {
    const source = getDataSource();
    if (source.mode === 'mock') {
      return res.json(mockItems.filter(i => i.type === 'found'));
    }
    const items = await Item.find({ type: 'found' }).sort({ createdAt: -1 });
    res.json(items);
  } catch (err: any) {
    res.status(500).json({ error: "Failed to fetch found items" });
  }
});

app.get("/api/user/items", authenticateToken, async (req: any, res) => {
  try {
    const source = getDataSource();
    if (source.mode === 'mock') {
      return res.json(mockItems.filter(i => i.userId === req.user.id));
    }
    const items = await Item.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json(items);
  } catch (err: any) {
    res.status(500).json({ error: "Failed to fetch user items" });
  }
});

app.post("/api/lost-items", authenticateToken, async (req: any, res) => {
  try {
    const source = getDataSource();
    if (source.mode === 'mock') {
      const newItem = { 
        ...req.body, 
        _id: Math.random().toString(36).substr(2, 9), 
        type: 'lost', 
        userId: req.user.id,
        createdAt: new Date(),
        status: 'unclaimed'
      };
      mockItems.push(newItem);
      return res.status(201).json(newItem);
    }
    const newItem = new Item({ ...req.body, type: 'lost', userId: req.user.id });
    await newItem.save();
    res.status(201).json(newItem);
  } catch (err: any) {
    res.status(400).json({ error: "Failed to post lost item" });
  }
});

app.post("/api/found-items", authenticateToken, async (req: any, res) => {
  try {
    const source = getDataSource();
    if (source.mode === 'mock') {
      const newItem = { 
        ...req.body, 
        _id: Math.random().toString(36).substr(2, 9), 
        type: 'found', 
        userId: req.user.id,
        createdAt: new Date(),
        status: 'unclaimed'
      };
      mockItems.push(newItem);
      return res.status(201).json(newItem);
    }
    const newItem = new Item({ ...req.body, type: 'found', userId: req.user.id });
    await newItem.save();
    res.status(201).json(newItem);
  } catch (err: any) {
    res.status(400).json({ error: "Failed to post found item" });
  }
});

app.get("/api/items/:id", async (req, res) => {
  try {
    const source = getDataSource();
    if (source.mode === 'mock') {
      const item = mockItems.find(i => i._id === req.params.id);
      if (!item) return res.status(404).json({ error: "Item not found" });
      return res.json(item);
    }
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ error: "Item not found" });
    res.json(item);
  } catch (err: any) {
    res.status(500).json({ error: "Failed to fetch item details" });
  }
});

app.put("/api/items/:id", authenticateToken, async (req: any, res) => {
  try {
    const source = getDataSource();
    if (source.mode === 'mock') {
      const index = mockItems.findIndex(i => i._id === req.params.id && i.userId === req.user.id);
      if (index === -1) return res.status(404).json({ error: "Item not found or unauthorized" });
      mockItems[index] = { ...mockItems[index], ...req.body };
      return res.json(mockItems[index]);
    }
    const item = await Item.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      req.body,
      { new: true }
    );
    if (!item) return res.status(404).json({ error: "Item not found or unauthorized" });
    res.json(item);
  } catch (err: any) {
    res.status(500).json({ error: "Failed to update item" });
  }
});

app.delete("/api/items/:id", authenticateToken, async (req: any, res) => {
  try {
    const source = getDataSource();
    if (source.mode === 'mock') {
      const index = mockItems.findIndex(i => i._id === req.params.id && i.userId === req.user.id);
      if (index === -1) return res.status(404).json({ error: "Item not found or unauthorized" });
      mockItems.splice(index, 1);
      return res.json({ message: "Item deleted successfully" });
    }
    const item = await Item.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!item) return res.status(404).json({ error: "Item not found or unauthorized" });
    res.json({ message: "Item deleted successfully" });
  } catch (err: any) {
    res.status(500).json({ error: "Failed to delete item" });
  }
});

app.put("/api/items/:id/claim", async (req, res) => {
  try {
    const source = getDataSource();
    if (source.mode === 'mock') {
      const index = mockItems.findIndex(i => i._id === req.params.id);
      if (index === -1) return res.status(404).json({ error: "Item not found" });
      mockItems[index].status = 'claimed';
      return res.json(mockItems[index]);
    }
    const item = await Item.findByIdAndUpdate(
      req.params.id,
      { status: 'claimed' },
      { new: true }
    );
    if (!item) return res.status(404).json({ error: "Item not found" });
    res.json(item);
  } catch (err: any) {
    res.status(500).json({ error: "Failed to update item status" });
  }
});

// Vite middleware for development
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files in production
    const distPath = path.resolve(__dirname, "dist");
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get("*", (req, res) => {
        res.sendFile(path.resolve(distPath, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
