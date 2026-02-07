import React, { useState } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Sparkles } from 'lucide-react';

const Borrow = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [amount, setAmount] = useState('');
    const [reason, setReason] = useState('');
    const [loading, setLoading] = useState(false);
    const [aiAnalysis, setAiAnalysis] = useState('');
    const [analyzing, setAnalyzing] = useState(false);

    const handleAnalyze = async () => {
        if (!reason.trim()) { alert('Please enter a reason first.'); return; }
        setAnalyzing(true);
        try {
            const prompt = `A member of a friends' emergency fund requests a loan for: "${reason}". Assess this with: 1. Urgency Level: (High, Medium, Low), 2. Category: (e.g., Medical, Vehicle), 3. Suggestion: A short, constructive alternative. Tone must be neutral, helpful.`;
            const res = await api.post('/ai/analyze', { prompt });
            setAiAnalysis(res.data.text);
        } catch (err) {
            console.error(err);
            setAiAnalysis('Could not fetch AI analysis.');
        } finally {
            setAnalyzing(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!amount || amount <= 0) return;

        setLoading(true);
        try {
            await api.post('/transactions/request', {
                userId: user.id,
                type: 'loan',
                amount: parseFloat(amount),
                reason: reason
            });
            alert('Loan request submitted! Waiting for approval.');
            navigate('/transactions');
        } catch (err) {
            console.error(err);
            alert('Failed to submit request');
        } finally {
            setLoading(false);
        }
    };

    const interest = amount ? parseFloat(amount) * 0.05 : 0;
    const totalRepay = amount ? parseFloat(amount) + interest : 0;

    return (
        <div className="max-w-xl mx-auto">
            <div className="bg-white p-6 sm:p-8 rounded-xl shadow-sm border border-gray-200">
                <h3 className="text-2xl font-bold text-gray-900">Request to Borrow</h3>
                <p className="mt-2 text-gray-600">Request funds for an emergency. An admin will review your request.</p>

                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                    <div>
                        <label htmlFor="borrow-amount" className="block text-sm font-medium text-gray-700">Amount (₹)</label>
                        <input
                            type="number"
                            id="borrow-amount"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            placeholder="e.g., 10000"
                            className="mt-1 w-full p-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                            required
                        />
                    </div>

                    <div>
                        <label htmlFor="loan-reason" className="block text-sm font-medium text-gray-700">Reason for Loan</label>
                        <textarea
                            id="loan-reason"
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            rows="3"
                            className="mt-1 w-full p-3 border border-gray-300 rounded-md"
                            placeholder="e.g., Urgent car repair"
                            required
                        ></textarea>
                    </div>

                    <button
                        type="button"
                        onClick={handleAnalyze}
                        disabled={analyzing || !reason}
                        className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300"
                    >
                        <Sparkles size={14} className="mr-1" />
                        {analyzing ? 'Analyzing...' : 'Analyze Reason'}
                    </button>

                    {aiAnalysis && (
                        <div className="p-3 bg-gray-50 border border-gray-200 rounded-md text-sm whitespace-pre-wrap text-gray-700">
                            {aiAnalysis}
                        </div>
                    )}

                    {amount > 0 && (
                        <div className="p-4 bg-gray-50 rounded-md border border-gray-200 space-y-2">
                            <div className="flex justify-between items-center">
                                <p className="text-sm text-gray-500">Interest (5% p.a.):</p>
                                <p className="font-semibold text-gray-800">₹{interest.toFixed(2)}</p>
                            </div>
                            <div className="flex justify-between items-center text-lg">
                                <p className="font-medium text-gray-700">Total to Repay:</p>
                                <p className="font-bold text-blue-600">₹{totalRepay.toFixed(2)}</p>
                            </div>
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-orange-500 text-white font-semibold p-3 rounded-md hover:bg-orange-600 disabled:bg-orange-300"
                    >
                        {loading ? 'Processing...' : 'Submit Borrow Request'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Borrow;
