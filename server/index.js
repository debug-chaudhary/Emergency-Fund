import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { query } from './db.js';

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Basic health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date() });
});

import authRoutes from './routes/auth.js';
import fundRoutes from './routes/fund.js';
import transactionRoutes from './routes/transactions.js';
import requestRoutes from './routes/requests.js';
import voteRoutes from './routes/votes.js';
import campaignRoutes from './routes/campaigns.js';
import aiRoutes from './routes/ai.js';

app.use('/api/auth', authRoutes);
app.use('/api/fund', fundRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/requests', requestRoutes);
app.use('/api/votes', voteRoutes);
app.use('/api/campaigns', campaignRoutes);
app.use('/api/ai', aiRoutes);

// Start server
app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});
