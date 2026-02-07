import React, { useEffect, useState } from 'react';
import api from '../api';
import { useNavigate } from 'react-router-dom';

const Campaigns = () => {
    const [campaigns, setCampaigns] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchCampaigns = async () => {
            try {
                const res = await api.get('/campaigns');
                setCampaigns(res.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchCampaigns();
    }, []);

    if (loading) return <div className="loader"></div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h3 className="text-2xl font-bold text-gray-900">Active Campaigns</h3>
                {/* Admin only button could go here */}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {campaigns.map(c => {
                    const percent = Math.min(100, (c.raised_amount / c.goal_amount) * 100);
                    return (
                        <div key={c.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col">
                            <div className="p-6 flex-1">
                                <div className="flex justify-between items-start">
                                    <h4 className="text-lg font-bold text-gray-900">{c.title}</h4>
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 capitalize">{c.status}</span>
                                </div>
                                <p className="mt-2 text-sm text-gray-500">{c.description}</p>
                                <div className="mt-4">
                                    <div className="flex justify-between text-sm font-medium mb-1">
                                        <span className="text-gray-900">₹{Number(c.raised_amount).toFixed(2)}</span>
                                        <span className="text-gray-500">of ₹{Number(c.goal_amount).toFixed(2)}</span>
                                    </div>
                                    <div className="w-full bg-gray-200 rounded-full h-2.5">
                                        <div className="bg-blue-600 h-2.5 rounded-full" style={{ width: `${percent}%` }}></div>
                                    </div>
                                </div>
                                <p className="mt-4 text-xs text-gray-400">Deadline: {new Date(c.deadline).toLocaleDateString()}</p>
                            </div>
                            <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
                                <button
                                    onClick={() => navigate('/contribute')}
                                    className="w-full flex justify-center items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                                >
                                    Contribute
                                </button>
                            </div>
                        </div>
                    );
                })}
                {campaigns.length === 0 && <p className="text-gray-500 col-span-3 text-center">No active campaigns.</p>}
            </div>
        </div>
    );
};

export default Campaigns;
