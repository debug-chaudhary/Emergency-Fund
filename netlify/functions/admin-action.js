import jwt from 'jsonwebtoken';
import { query } from './db.js';

export const handler = async (event, context) => {
    const headers = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        'Access-Control-Allow-Methods': 'POST, OPTIONS'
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
        if (decoded.role !== 'admin') {
            return { statusCode: 403, headers, body: JSON.stringify({ message: 'Forbidden: Admins only' }) };
        }

        const { request_id, action } = JSON.parse(event.body);

        if (!['approve', 'reject'].includes(action)) {
            return { statusCode: 400, headers, body: JSON.stringify({ message: 'Invalid action' }) };
        }

        // Get the request
        const reqRes = await query('SELECT * FROM requests WHERE id = $1', [request_id]);
        if (reqRes.rows.length === 0) {
            return { statusCode: 404, headers, body: JSON.stringify({ message: 'Request not found' }) };
        }
        const request = reqRes.rows[0];

        if (request.status !== 'pending') {
            return { statusCode: 400, headers, body: JSON.stringify({ message: 'Request already processed' }) };
        }

        if (action === 'reject') {
            await query("UPDATE requests SET status = 'rejected' WHERE id = $1", [request_id]);
            return { statusCode: 200, headers, body: JSON.stringify({ message: 'Request rejected' }) };
        }

        if (action === 'approve') {
            // Start transaction? Neon serverless might not support multi-statement transactions in one go easily via helper, 
            // but we can just run queries sequentially. Robustness assumes meaningful error handling.

            // 1. Update request status
            await query("UPDATE requests SET status = 'approved' WHERE id = $1", [request_id]);

            // 2. Insert into transactions
            const transType = request.type === 'contribution' ? 'deposit' : 'withdrawal';
            await query(
                'INSERT INTO transactions (user_id, group_id, amount, type, description) VALUES ($1, $2, $3, $4, $5)',
                [request.user_id, request.group_id, request.amount, transType, `Approved ${request.type}`]
            );

            // 3. Update group balance
            const balanceChange = request.type === 'contribution' ? request.amount : -request.amount;
            await query(
                'UPDATE groups SET total_balance = total_balance + $1 WHERE id = $2',
                [balanceChange, request.group_id]
            );

            return { statusCode: 200, headers, body: JSON.stringify({ message: 'Request approved and processed' }) };
        }

    } catch (error) {
        console.error('Admin action error:', error);
        return {
            statusCode: 500,
            headers,
            body: JSON.stringify({ message: 'Server error', error: error.message })
        };
    }
};
