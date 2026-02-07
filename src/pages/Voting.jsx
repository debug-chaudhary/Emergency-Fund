import React, { useEffect, useState } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { Check, X } from 'lucide-react';

const Voting = () => {
    const { user } = useAuth();
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchRequests = async () => {
        try {
            // Fetch pending requests that are loans (usually loans require voting)
            const res = await api.get('/requests/pending');
            const loans = res.data.filter(r => r.type === 'loan');

            // For each loan, fetch my vote status? 
            // Better to have backend return "hasVoted" flag or list of voters.
            // The prototype simulated this.
            // Let's iterate and fetch votes for now (n+1 problem but ok for prototype)
            // Or just try to vote and handle error.

            // Ideally backend should return this.
            // Let's just list them and handle "already voted" on click.
            setRequests(loans);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRequests();
    }, []);

    const handleVote = async (requestId, voteType) => {
        try {
            await api.post('/votes', {
                requestId,
                userId: user.id,
                vote: voteType
            });
            alert('Vote recorded');
            // Optimistically update UI or refetch?
            // Refetch simple.
            fetchRequests();
        } catch (err) {
            console.error(err);
            alert(err.response?.data?.error || 'Failed to vote');
        }
    };

    if (loading) return <div className="loader"></div>;

    return (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">Pending Requests & Voting</h3>
            <p className="text-gray-600 mb-6">Vote on fund distribution requests. Requests need majority approval.</p>

            <div className="space-y-4">
                {requests.map(req => (
                    <div key={req.id} className="bg-gray-50 p-4 rounded-lg border border-gray-200 flex flex-col sm:flex-row justify-between items-center gap-4">
                        <div>
                            <p className="font-semibold text-gray-900">{req.user_name} requests ₹{Number(req.amount).toFixed(2)}</p>
                            <p className="text-sm text-gray-500">Date: {new Date(req.created_at).toLocaleDateString()} • Reason: {req.reason}</p>
                        </div>
                        <div className="flex gap-2">
                            <button
                                onClick={() => handleVote(req.id, 'approve')}
                                className="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700"
                            >
                                <Check size={16} className="mr-1" /> Approve
                            </button>
                            <button
                                onClick={() => handleVote(req.id, 'reject')}
                                className="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700"
                            >
                                <X size={16} className="mr-1" /> Reject
                            </button>
                        </div>
                    </div>
                ))}
                {requests.length === 0 && <p className="text-gray-500 text-center py-4">No pending requests requiring a vote.</p>}
            </div>
        </div>
    );
};

export default Voting;
