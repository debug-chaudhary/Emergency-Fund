import jwt from 'jsonwebtoken';
import { query } from './db.js';

export const handler = async (event, context) => {
    const headers = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        'Access-Control-Allow-Methods': 'GET, OPTIONS'
    };

    if (event.httpMethod === 'OPTIONS') {
        return { statusCode: 200, headers, body: '' };
    }

    try {
        const token = event.headers.authorization?.split(' ')[1];
        if (!token) {
            return { statusCode: 401, headers, body: JSON.stringify({ message: 'Unauthorized' }) };
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const userId = decoded.id;

        // Fetch user dashboard data
        // 1. User Balance (Calculated from transactions) - simplistic approach: sum of deposits/withdrawals
        // 2. Group Balance (Total of all groups or a specific group)
        // 3. Recent Transactions
        // 4. Pending Requests

        // Get User Details
        const userRes = await query('SELECT name, email, role FROM users WHERE id = $1', [userId]);
        const user = userRes.rows[0];

        // Get Group Stats (Assuming single group for now or aggregate)
        const groupsRes = await query('SELECT * FROM groups');
        const groups = groupsRes.rows;

        // Get User Transactions
        const transactionsRes = await query(
            'SELECT * FROM transactions WHERE user_id = $1 ORDER BY created_at DESC LIMIT 10',
            [userId]
        );

        // Get Pending Requests
        const requestsRes = await query(
            'SELECT * FROM requests WHERE user_id = $1 AND status = \'pending\'',
            [userId]
        );

        // Calculate total contributed by user (simple sum of 'deposit' transactions)
        const contributionRes = await query(
            "SELECT SUM(amount) as total FROM transactions WHERE user_id = $1 AND type = 'deposit'",
            [userId]
        );
        const totalContributed = contributionRes.rows[0].total || 0;


        return {
            statusCode: 200,
            headers,
            body: JSON.stringify({
                user,
                groups,
                transactions: transactionsRes.rows,
                requests: requestsRes.rows,
                totalContributed
            })
        };

    } catch (error) {
        console.error('Dashboard error:', error);
        return {
            statusCode: 500,
            headers,
            body: JSON.stringify({ message: 'Server error' })
        };
    }
};
