import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

import authRoutes from './routes/authRoutes.js';
import crudRoutes from './routes/crudRoutes.js';
import teamRoutes from './routes/teamRoutes.js';
import whatsappRoutes from './routes/whatsappRoutes.js';

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/api/health', (req, res) => res.json({ ok: true }));

app.use('/api/auth', authRoutes);
app.use('/api/team', teamRoutes);
app.use('/api/whatsapp', whatsappRoutes);
app.use('/api', crudRoutes);

const PORT = process.env.PORT || 5000;
const MONGO = process.env.MONGO_URI || process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/dialmitra';

mongoose.connect(MONGO)
  .then(() => {
    console.log('MongoDB connected');
    app.listen(PORT, () => console.log(`Server on ${PORT}`));
  })
  .catch(e => console.log('Mongo error:', e.message));