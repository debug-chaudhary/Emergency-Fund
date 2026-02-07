import express from 'express';
import { query } from '../db.js';

const router = express.Router();

router.get('/', async (req, res) => {
    try {
        const result = await query("SELECT * FROM campaigns WHERE status = 'active'");
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

router.post('/', async (req, res) => {
    const { title, description, goalAmount, deadline } = req.body;
    try {
        const result = await query(
            `INSERT INTO campaigns (title, description, goal_amount, deadline, status)
       VALUES ($1, $2, $3, $4, 'active')
       RETURNING *`,
            [title, description, goalAmount, deadline]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

export default router;
