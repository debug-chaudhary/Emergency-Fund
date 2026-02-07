import React, { useState } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Repay = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [amount, setAmount] = useState('');
    const [loading, setLoading] = useState(false);

    // Calculate outstanding
    // Ideally we should fetch this fresh from API, but user.stats is available from context
    // We can also just show what is in context for now.
    const outstanding = user.stats?.amountBorrowed || 0;

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!amount || amount <= 0) return;
        if (parseFloat(amount) > outstanding) {
            alert('You cannot repay more than you owe.');
            return;
        }

        setLoading(true);
        try {
            await api.post('/transactions/request', {
                userId: user.id,
                type: 'repayment', // 'repayment' maps to loan_repayment sort of
                amount: parseFloat(amount),
                reason: 'Loan Repayment'
            });
            alert('Repayment request submitted! Waiting for approval.');
            navigate('/transactions');
        } catch (err) {
            console.error(err);
            alert('Failed to submit request');
        } finally {
            setLoading(false);
        }
    };

    if (outstanding <= 0) {
        return (
            <div className="max-w-xl mx-auto bg-white p-8 rounded-xl shadow-sm border border-gray-200 text-center">
                <h3 className="text-2xl font-bold text-gray-900">No Outstanding Loans</h3>
                <p className="mt-2 text-gray-600">You are debt-free! Great job.</p>
            </div>
        );
    }

    return (
        <div className="max-w-xl mx-auto">
            <div className="bg-white p-6 sm:p-8 rounded-xl shadow-sm border border-gray-200">
                <h3 className="text-2xl font-bold text-gray-900">Request Loan Repayment</h3>

                <div className="mt-4 p-4 bg-blue-50 text-blue-800 rounded-md border border-blue-200">
                    <p>Your outstanding loan balance is: <strong className="text-xl">₹{Number(outstanding).toFixed(2)}</strong></p>
                </div>

                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                    <div>
                        <label htmlFor="repay-amount" className="block text-sm font-medium text-gray-700">Amount to Repay (₹)</label>
                        <input
                            type="number"
                            id="repay-amount"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            placeholder="Enter amount"
                            className="mt-1 w-full p-3 border border-gray-300 rounded-md"
                            required
                            min="1"
                            max={outstanding}
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-green-600 text-white font-semibold p-3 rounded-md hover:bg-green-700 disabled:bg-green-300"
                    >
                        {loading ? 'Processing...' : 'Request Repayment'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Repay;
