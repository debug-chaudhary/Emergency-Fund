import express from 'express';
import { query } from '../db.js';

const router = express.Router();

router.post('/', async (req, res) => {
    const { requestId, userId, vote } = req.body; // vote: 'approve' or 'reject'

    try {
        // Check if user already voted
        const existingVote = await query(
            'SELECT id FROM votes WHERE request_id = $1 AND user_id = $2',
            [requestId, userId]
        );

        if (existingVote.rows.length > 0) {
            return res.status(400).json({ error: 'You have already voted on this request' });
        }

        await query(
            'INSERT INTO votes (request_id, user_id, vote) VALUES ($1, $2, $3)',
            [requestId, userId, vote]
        );

        res.json({ message: 'Vote recorded' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Get votes for a request
router.get('/:requestId', async (req, res) => {
    const { requestId } = req.params;
    try {
        const result = await query(
            'SELECT user_id, vote FROM votes WHERE request_id = $1',
            [requestId]
        );
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

export default router;
