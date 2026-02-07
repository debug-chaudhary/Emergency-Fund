import React, { useState } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Contribute = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [amount, setAmount] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!amount || amount <= 0) return;

        setLoading(true);
        try {
            await api.post('/transactions/request', {
                userId: user.id,
                type: 'contribution',
                amount: parseFloat(amount),
                reason: 'Direct Contribution'
            });
            alert('Request submitted! waiting for admin approval.');
            navigate('/transactions');
        } catch (err) {
            console.error(err);
            alert('Failed to submit request');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-xl mx-auto">
            <div className="bg-white p-6 sm:p-8 rounded-xl shadow-sm border border-gray-200">
                <h3 className="text-2xl font-bold text-gray-900">Request a Contribution</h3>
                <p className="mt-2 text-gray-600">Submit a request to add funds. An admin will approve it after payment.</p>

                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                    <div>
                        <label htmlFor="contribute-amount" className="block text-sm font-medium text-gray-700">Amount (₹)</label>
                        <input
                            type="number"
                            id="contribute-amount"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            placeholder="e.g., 5000"
                            className="mt-1 w-full p-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                            required
                            min="1"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-blue-600 text-white font-semibold p-3 rounded-md hover:bg-blue-700 disabled:bg-blue-300"
                    >
                        {loading ? 'Processing...' : 'Request Contribution'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Contribute;
