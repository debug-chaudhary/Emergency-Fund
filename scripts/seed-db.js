import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
        rejectUnauthorized: false
    }
});

const users = [
    { name: 'Ankit Kushwaha', email: 'ankit@example.com', role: 'admin' },
    { name: 'Krishan Kant Jha', email: 'krishan@example.com', role: 'user' },
    { name: 'Ashish Thakur', email: 'ashish@example.com', role: 'user' },
    { name: 'Kumar Pal', email: 'kumarpal@example.com', role: 'user' },
    { name: 'Pankaj', email: 'pankaj@example.com', role: 'user' },
    { name: 'Surender', email: 'surender@example.com', role: 'user' },
    { name: 'Rohit Kumar Chaudhary', email: 'amit@example.com', role: 'user' }
];

async function seedDb() {
    try {
        console.log('Seeding users...');
        for (const user of users) {
            await pool.query(
                `INSERT INTO users (name, email, role, password_hash)
         VALUES ($1, $2, $3, 'hashed_password_placeholder')
         ON CONFLICT (email) DO NOTHING`,
                [user.name, user.email, user.role]
            );
        }
        console.log('Users seeded successfully.');
    } catch (err) {
        console.error('Error seeding database:', err);
    } finally {
        await pool.end();
    }
}

seedDb();
