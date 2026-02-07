import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { query } from './db.js';

export const handler = async (event, context) => {
    // CORS headers
    const headers = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'POST, OPTIONS'
    };

    if (event.httpMethod === 'OPTIONS') {
        return {
            statusCode: 200,
            headers,
            body: JSON.stringify({ message: 'Successful preflight call.' })
        };
    }

    try {
        const { action, email, password, name, upi_id } = JSON.parse(event.body);

        if (action === 'signup') {
            // Check if user exists
            const userCheck = await query('SELECT id FROM users WHERE email = $1', [email]);
            if (userCheck.rows.length > 0) {
                return {
                    statusCode: 400,
                    headers,
                    body: JSON.stringify({ message: 'User already exists' })
                };
            }

            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(password, salt);

            const result = await query(
                'INSERT INTO users (name, email, password_hash, upi_id) VALUES ($1, $2, $3, $4) RETURNING id, name, email, role',
                [name, email, hashedPassword, upi_id]
            );

            const user = result.rows[0];
            const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });

            return {
                statusCode: 201,
                headers,
                body: JSON.stringify({ token, user })
            };
        } else if (action === 'login') {
            const result = await query('SELECT * FROM users WHERE email = $1', [email]);
            if (result.rows.length === 0) {
                return {
                    statusCode: 400,
                    headers,
                    body: JSON.stringify({ message: 'Invalid credentials' })
                };
            }

            const user = result.rows[0];
            const validPassword = await bcrypt.compare(password, user.password_hash);
            if (!validPassword) {
                return {
                    statusCode: 400,
                    headers,
                    body: JSON.stringify({ message: 'Invalid credentials' })
                };
            }

            const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });

            return {
                statusCode: 200,
                headers,
                body: JSON.stringify({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } })
            };
        }

        return {
            statusCode: 400,
            headers,
            body: JSON.stringify({ message: 'Invalid action' })
        };

    } catch (error) {
        console.error('Auth error:', error);
        return {
            statusCode: 500,
            headers,
            body: JSON.stringify({ message: 'Server error', error: error.message })
        };
    }
};
