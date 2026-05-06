import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { initDatabase } from './database';
import authRoutes from './routes/auth';
import userRoutes from './routes/users';
import courseRoutes from './routes/courses';
import postRoutes from './routes/posts';
import commentRoutes from './routes/comments';
import pointRoutes from './routes/points';
import adminRoutes from './routes/admin';
import uploadRoutes from './routes/upload';

const app = express();
const PORT = process.env.PORT || 3001;
const BASE_PATH = process.env.BASE_PATH || '/StockInvestmentLearning';

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Initialize database
initDatabase();

// Static uploads
app.use(`${BASE_PATH}/uploads`, express.static(path.join(__dirname, '..', 'uploads')));

// API Routes (under base path)
app.use(`${BASE_PATH}/api/auth`, authRoutes);
app.use(`${BASE_PATH}/api/users`, userRoutes);
app.use(`${BASE_PATH}/api/courses`, courseRoutes);
app.use(`${BASE_PATH}/api/posts`, postRoutes);
app.use(`${BASE_PATH}/api/comments`, commentRoutes);
app.use(`${BASE_PATH}/api/points`, pointRoutes);
app.use(`${BASE_PATH}/api/admin`, adminRoutes);
app.use(`${BASE_PATH}/api/upload`, uploadRoutes);

// Health check
app.get(`${BASE_PATH}/api/health`, (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Serve frontend static files
const clientDist = path.join(__dirname, '..', '..', 'client', 'dist');
if (fs.existsSync(clientDist)) {
  app.use(BASE_PATH, express.static(clientDist));
  // SPA fallback - serve index.html for all non-API routes
  app.get(`${BASE_PATH}/*`, (req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}${BASE_PATH}`);
});

export default app;
