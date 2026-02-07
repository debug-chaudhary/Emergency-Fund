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
        const userId = decoded.id;

        const { group_id, amount, type, reason } = JSON.parse(event.body);

        if (!amount || !type || !group_id) {
            return { statusCode: 400, headers, body: JSON.stringify({ message: 'Missing required fields' }) };
        }

        if (!['contribution', 'loan'].includes(type)) {
            return { statusCode: 400, headers, body: JSON.stringify({ message: 'Invalid request type' }) };
        }

        const text = 'INSERT INTO requests (user_id, group_id, amount, type, reason) VALUES ($1, $2, $3, $4, $5) RETURNING *';
        const values = [userId, group_id, amount, type, reason];

        const result = await query(text, values);

        return {
            statusCode: 201,
            headers,
            body: JSON.stringify({ message: 'Request submitted successfully', request: result.rows[0] })
        };

    } catch (error) {
        console.error('Submit request error:', error);
        return {
            statusCode: 500,
            headers,
            body: JSON.stringify({ message: 'Server error', error: error.message })
        };
    }
};
