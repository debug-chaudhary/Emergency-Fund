import express from 'express';
import { query } from '../db.js';

const router = express.Router();

// Get pending requests
router.get('/pending', async (req, res) => {
    try {
        const result = await query(`
      SELECT r.*, u.name as user_name 
      FROM requests r
      JOIN users u ON r.user_id = u.id
      WHERE r.status = 'pending'
      ORDER BY r.created_at DESC
    `);

        // Also attach vote counts if any
        // For now, just requests
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Approve or Reject request (Admin)
router.post('/action', async (req, res) => {
    const { requestId, action, adminId } = req.body; // action: 'approve' or 'reject'

    try {
        // Verify admin
        const adminQuery = await query('SELECT role FROM users WHERE id = $1', [adminId]);
        if (adminQuery.rows.length === 0 || adminQuery.rows[0].role !== 'admin') {
            return res.status(403).json({ error: 'Unauthorized' });
        }

        if (action === 'reject') {
            await query("UPDATE requests SET status = 'rejected' WHERE id = $1", [requestId]);
            return res.json({ message: 'Request rejected' });
        }

        if (action === 'approve') {
            const client = await query('BEGIN'); // Start transaction if possible, but our query wrapper is simple. 
            // We might need a real client for transactions. 
            // For now, sequential queries allow small race conditions but ok for prototype.

            try {
                // Get request details
                const reqResult = await query('SELECT * FROM requests WHERE id = $1', [requestId]);
                if (reqResult.rows.length === 0) throw new Error('Request not found');
                const reqData = reqResult.rows[0];

                // Update request status
                await query("UPDATE requests SET status = 'approved' WHERE id = $1", [requestId]);

                // Create actual transaction
                let transType = '';
                if (reqData.type === 'contribution') transType = 'contribution';
                else if (reqData.type === 'loan') transType = 'withdrawal';
                else if (reqData.type === 'repayment') transType = 'loan_repayment';

                await query(
                    `INSERT INTO transactions (user_id, amount, type, status, description, created_at)
                 VALUES ($1, $2, $3, 'success', $4, NOW())`,
                    [reqData.user_id, reqData.amount, transType, reqData.reason || 'Approved Request']
                );

                // await query('COMMIT');
                res.json({ message: 'Request approved and processed' });
            } catch (e) {
                // await query('ROLLBACK');
                throw e;
            }
        }

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

export default router;
