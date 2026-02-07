import crypto from 'crypto';
import { query } from './db.js';

export const handler = async (event, context) => {
    // Webhooks are usually POST requests
    if (event.httpMethod !== 'POST') {
        return { statusCode: 405, body: 'Method Not Allowed' };
    }

    try {
        const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
        const signature = event.headers['x-razorpay-signature'];
        const body = event.body;

        const expectedSignature = crypto
            .createHmac('sha256', secret)
            .update(body)
            .digest('hex');

        if (signature !== expectedSignature) {
            return { statusCode: 400, body: 'Invalid signature' };
        }

        const payload = JSON.parse(body);
        const { event: eventType, payload: data } = payload;

        if (eventType === 'payment.captured') {
            const payment = data.payment.entity;
            const notes = payment.notes;
            const amount = payment.amount / 100; // Convert back to main unit

            // Insert into transactions
            // We assume user_id and group_id are passed in notes
            if (notes.user_id && notes.group_id) {
                await query(
                    'INSERT INTO transactions (user_id, group_id, amount, type, description, status) VALUES ($1, $2, $3, $4, $5, $6)',
                    [notes.user_id, notes.group_id, amount, 'deposit', `Razorpay Payment ${payment.id}`, 'success']
                );

                // Update group balance
                await query(
                    'UPDATE groups SET total_balance = total_balance + $1 WHERE id = $2',
                    [amount, notes.group_id]
                );
            }
        }

        return { statusCode: 200, body: JSON.stringify({ status: 'ok' }) };

    } catch (error) {
        console.error('Webhook error:', error);
        return { statusCode: 500, body: JSON.stringify({ message: 'Server error' }) };
    }
};
