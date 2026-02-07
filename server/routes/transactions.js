import express from 'express';
import { query } from '../db.js';

const router = express.Router();

// Get all transactions (or filter by user)
router.get('/', async (req, res) => {
    const { userId } = req.query;
    try {
        let sql = `
      SELECT t.*, u.name as user_name 
      FROM transactions t 
      JOIN users u ON t.user_id = u.id 
      WHERE 1=1
    `;
        const params = [];

        if (userId) {
            sql += ` AND t.user_id = $1`;
            params.push(userId);
        }

        sql += ` ORDER BY t.created_at DESC`;

        const result = await query(sql, params);
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Create a new REQUEST (Contribution, Loan, Repayment)
// This puts it in 'requests' table/pending state, OR directly in transactions if reliable?
// The prototype had ADMIN approval for everything.
// Let's use the 'requests' table for Pending items.
// And 'transactions' table for Completed items.

router.post('/request', async (req, res) => {
    const { userId, type, amount, reason } = req.body;
    // type: 'contribution', 'loan', 'repayment' (custom type for request)

    try {
        // Validate
        if (!userId || !amount || amount <= 0) {
            return res.status(400).json({ error: 'Invalid input' });
        }

        // Insert into requests
        // users table 'role' check removed for now, backend logic simplifies to "create request"

        const result = await query(
            `INSERT INTO requests (user_id, type, amount, reason, status)
       VALUES ($1, $2, $3, $4, 'pending')
       RETURNING *`,
            [userId, type.toLowerCase(), amount, reason]
        );

        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// For Repayment, it might be auto-approved or manual?
// Let's keep it manual for consistency with prototype.

export default router;
