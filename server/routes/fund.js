import express from 'express';
import { query } from '../db.js';

const router = express.Router();

router.get('/stats', async (req, res) => {
    try {
        // Total fund balance
        // Either sum of all contributions - sum of all withdrawals (loans) + sum of repayments
        // Or just check the group balance if maintained.
        // Let's calculate from transactions for accuracy.

        const result = await query(`
      SELECT 
        COALESCE(SUM(CASE WHEN type IN ('contribution', 'loan_repayment', 'deposit') THEN amount ELSE 0 END), 0) -
        COALESCE(SUM(CASE WHEN type IN ('withdrawal') THEN amount ELSE 0 END), 0) as total_balance
      FROM transactions WHERE status = 'success'
    `);

        // Also get total interest earned? (repayment amount - principal) - complicated.
        // For now, simple cash flow.

        res.json({
            totalBalance: parseFloat(result.rows[0].total_balance)
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

export default router;
