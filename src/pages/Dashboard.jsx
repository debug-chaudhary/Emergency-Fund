import React, { useEffect, useState } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import { Wallet, TrendingUp, HandCoins, AlertCircle, Sparkles, ArrowUpRight } from 'lucide-react';

ChartJS.register(ArcElement, Tooltip, Legend);

const StatCard = ({ title, value, icon: Icon, color, trend }) => (
    <div className="glass-card p-6 flex flex-col justify-between relative overflow-hidden group">
        <div className={`absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity ${color}`}>
            <Icon size={80} />
        </div>
        <div>
            <p className="text-sm font-medium text-gray-500">{title}</p>
            <h3 className="text-2xl sm:text-3xl font-bold text-secondary-900 mt-1">{value}</h3>
        </div>
        {trend && (
            <div className="flex items-center mt-4 text-xs font-medium text-green-600 bg-green-50 w-fit px-2 py-1 rounded-full">
                <TrendingUp size={14} className="mr-1" />
                <span>{trend}</span>
            </div>
        )}
    </div>
);

const Dashboard = () => {
    const { user } = useAuth();
    const [fundStats, setFundStats] = useState({ totalBalance: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await api.get('/fund/stats');
                setFundStats(res.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    const chartData = {
        labels: ['My Contributions', 'Others'],
        datasets: [
            {
                data: [user.stats?.totalContributions || 0, Math.max(0, fundStats.totalBalance - (user.stats?.totalContributions || 0))],
                backgroundColor: ['#4f46e5', '#e2e8f0'],
                borderWidth: 0,
                hoverOffset: 4,
            },
        ],
    };

    const chartOptions = {
        cutout: '75%',
        plugins: {
            legend: {
                position: 'bottom',
                labels: {
                    usePointStyle: true,
                    padding: 20,
                    font: {
                        family: "'Inter', sans-serif",
                        size: 12
                    }
                }
            }
        }
    };

    if (loading) return <div className="min-h-[80vh] flex items-center justify-center"><div className="loader"></div></div>;

    const formatCurrency = (amount) => `₹${Number(amount).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Page Title */}
            <div>
                <h1 className="text-2xl font-bold text-secondary-900">Dashboard Overview</h1>
                <p className="text-gray-500">Track your contributions and fund status.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Total Fund Balance */}
                <StatCard
                    title="Total Fund Balance"
                    value={formatCurrency(fundStats.totalBalance)}
                    icon={Wallet}
                    color="text-primary-600"
                    trend="+12% from last month"
                />

                {/* My Contributions */}
                <StatCard
                    title="My Contributions"
                    value={formatCurrency(user.stats?.totalContributions || 0)}
                    icon={HandCoins}
                    color="text-emerald-600"
                />

                {/* My Outstanding Loan */}
                <StatCard
                    title="Outstanding Loan"
                    value={formatCurrency(user.stats?.amountBorrowed || 0)}
                    icon={AlertCircle}
                    color="text-red-500"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Chart */}
                <div className="glass-card p-6 flex flex-col items-center justify-center lg:col-span-1">
                    <h4 className="text-sm font-medium text-gray-500 mb-6 self-start w-full border-b pb-2">Fund Composition</h4>
                    <div className="w-full h-64 relative">
                        <Doughnut data={chartData} options={chartOptions} />
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                            <div className="text-center">
                                <span className="text-xs text-gray-400">Your Share</span>
                                <p className="text-xl font-bold text-primary-600">
                                    {fundStats.totalBalance > 0
                                        ? `${((user.stats?.totalContributions || 0) / fundStats.totalBalance * 100).toFixed(1)}%`
                                        : '0%'}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* AI Advisor & Quick Actions */}
                <div className="lg:col-span-2 space-y-6">
                    {/* AI Advisor */}
                    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-900 to-purple-900 text-white p-8 shadow-lg">
                        <div className="relative z-10">
                            <div className="flex items-center gap-2 mb-4">
                                <Sparkles className="text-yellow-300" />
                                <h3 className="text-lg font-bold font-display">AI Financial Advisor</h3>
                            </div>
                            <p className="text-indigo-100 mb-6 max-w-lg">
                                Based on your current contributions, you're on track! Consider increasing your monthly contribution by ₹500 to reach the next tier.
                            </p>
                            <button className="px-5 py-2.5 bg-white text-indigo-900 rounded-lg font-medium text-sm hover:bg-indigo-50 transition-colors shadow-sm inline-flex items-center">
                                Get Personalized Tips
                                <ArrowUpRight size={16} className="ml-2" />
                            </button>
                        </div>
                        {/* Decorative Background */}
                        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
                        <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-64 h-64 bg-indigo-500 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
                    </div>

                    {/* Placeholder for Recent Activity could go here */}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
