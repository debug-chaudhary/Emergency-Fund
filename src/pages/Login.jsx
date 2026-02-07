// src/pages/Login.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';

const Login = () => {
    const [users, setUsers] = useState([]);
    const [selectedUser, setSelectedUser] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const { login } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const res = await api.get('/auth/users');
                setUsers(res.data);
            } catch (err) {
                setError('Failed to load users');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchUsers();
    }, []);

    const handleLogin = async (e) => {
        e.preventDefault();
        if (!selectedUser) return;

        try {
            await login(selectedUser);
            navigate('/');
        } catch {
            setError('Login failed');
        }
    };

    if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="loader"></div></div>;

    return (
        <div className="min-h-screen w-full flex items-center justify-center bg-gray-100 p-4">
            <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-xl shadow-lg border border-gray-200">
                <div className="text-center">
                    <h2 className="text-3xl font-bold text-gray-900">
                        Friend Circle Emergency Fund
                    </h2>
                    <p className="mt-2 text-sm text-gray-600">
                        Please select your profile to log in
                    </p>
                </div>

                {error && <div className="p-3 bg-red-100 text-red-700 rounded-md text-sm">{error}</div>}

                <form className="space-y-4" onSubmit={handleLogin}>
                    <div>
                        <label htmlFor="user-select" className="sr-only">Select User</label>
                        <select
                            id="user-select"
                            value={selectedUser}
                            onChange={(e) => setSelectedUser(e.target.value)}
                            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-3 border"
                            required
                        >
                            <option value="" disabled>Select a user...</option>
                            {users.map(u => (
                                <option key={u.id} value={u.id}>{u.name} ({u.role})</option>
                            ))}
                        </select>
                    </div>
                    <button
                        type="submit"
                        disabled={!selectedUser}
                        className="group relative flex w-full justify-center rounded-md border border-transparent bg-blue-600 py-3 px-4 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                        Log In
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Login;
