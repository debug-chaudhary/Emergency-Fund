import React, { useEffect, useState } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';

const Transactions = () => {
    const { user } = useAuth();
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchTransactions = async () => {
            try {
                // Determine if we are on 'My Transactions' or 'Group Activity' route
                // For now, let's fetch all and filter client side or backend handles it.
                // The API endpoint supports userId query param.
                const isGroupActivity = window.location.pathname === '/group-activity';
                const url = isGroupActivity ? '/transactions' : `/transactions?userId=${user.id}`;

                const res = await api.get(url);
                setTransactions(res.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchTransactions();
    }, [user.id]);

    if (loading) return <div className="loader"></div>;

    const formatCurrency = (amount) => `₹${Number(amount).toFixed(2)}`;

    return (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">
                {window.location.pathname === '/group-activity' ? 'Group Activity' : 'My Transaction History'}
            </h3>

            <div className="overflow-x-auto mt-4">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                            <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {transactions.map(t => (
                            <tr key={t.id}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(t.created_at).toLocaleDateString()}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{t.user_name}</td>
                                <td className={`px-6 py-4 whitespace-nowrap text-sm font-medium capitalize ${t.type === 'contribution' ? 'text-green-600' :
                                        t.type === 'withdrawal' ? 'text-red-600' : 'text-blue-600'
                                    }`}>
                                    {t.type.replace('_', ' ')}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800 text-right">{formatCurrency(t.amount)}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-center">
                                    <span className={`status-badge status-${t.status}`}>
                                        {t.status}
                                    </span>
                                </td>
                            </tr>
                        ))}
                        {transactions.length === 0 && (
                            <tr><td colspan="5" className="text-center py-6 text-gray-500">No transactions found.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Transactions;
