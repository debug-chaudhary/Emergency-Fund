import express from 'express';
import { query } from '../db.js';

const router = express.Router();

// Get all users for the login screen
router.get('/users', async (req, res) => {
    try {
        const result = await query('SELECT id, name, email, role FROM users ORDER BY name');
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// "Login" - just returns user details for now
router.post('/login', async (req, res) => {
    const { userId } = req.body;
    try {
        const result = await query('SELECT id, name, email, role FROM users WHERE id = $1', [userId]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        const user = result.rows[0];

        // Fetch user stats (balance, etc.)
        // For now, let's just return basic info. Stats can be fetched separately or here.
        const stats = await query(`
      SELECT 
        COALESCE(SUM(CASE WHEN type = 'contribution' THEN amount ELSE 0 END), 0) as total_contributions,
        COALESCE(SUM(CASE WHEN type IN ('loan', 'loan_repayment') THEN amount ELSE 0 END), 0) as loan_balance 
      FROM transactions WHERE user_id = $1 AND status = 'success'
    `, [userId]); // This logic might need refinement based on exact accounting

        // Better logic for loan balance: (loans taken) - (repayments made)
        // Actually, transactions table stores completed transactions.
        // Loans: type='withdrawal' (borrow) vs 'deposit' (repay)?
        // Schema has 'deposit', 'withdrawal', 'loan_repayment', 'contribution'.
        // Borrow -> withdrawal. Repay -> loan_repayment. contribution -> contribution.

        const loanQuery = await query(`
        SELECT
            COALESCE(SUM(CASE WHEN type = 'withdrawal' THEN amount ELSE 0 END), 0) as borrowed,
            COALESCE(SUM(CASE WHEN type = 'loan_repayment' THEN amount ELSE 0 END), 0) as repaid
        FROM transactions WHERE user_id = $1 AND status = 'success'
    `, [userId]);

        const borrowed = parseFloat(loanQuery.rows[0].borrowed);
        const repaid = parseFloat(loanQuery.rows[0].repaid);
        const currentLoan = borrowed - repaid;

        // Contributions
        const contribQuery = await query(`
        SELECT COALESCE(SUM(amount), 0) as total
        FROM transactions WHERE user_id = $1 AND type = 'contribution' AND status = 'success'
    `, [userId]);

        res.json({
            ...user,
            stats: {
                totalContributions: parseFloat(contribQuery.rows[0].total),
                amountBorrowed: currentLoan, // Simplify interest for now
                interestAccrued: 0 // Placeholder
            }
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

export default router;
