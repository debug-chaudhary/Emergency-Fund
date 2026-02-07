// src/components/Sidebar.jsx
import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, Megaphone, HandCoins, Vote, Landmark, Banknote, History, Users, ShieldCheck, LogOut, X, Wallet } from 'lucide-react';
import clsx from 'clsx';

const Sidebar = ({ isOpen, onClose }) => {
    const { user, logout } = useAuth();

    if (!user) return null;

    const links = [
        { to: '/', label: 'Overview', icon: LayoutDashboard },
        { to: '/campaigns', label: 'Campaigns', icon: Megaphone },
        { to: '/contribute', label: 'Contribute', icon: HandCoins },
        { to: '/voting', label: 'Voting', icon: Vote },
        { to: '/borrow', label: 'Borrow', icon: Landmark },
        { to: '/repay', label: 'Repay', icon: Banknote },
        { to: '/transactions', label: 'Transactions', icon: History },
        { to: '/group-activity', label: 'Community', icon: Users },
    ];

    if (user.role === 'admin') {
        links.push({ to: '/admin', label: 'Admin Panel', icon: ShieldCheck, className: 'text-red-400 hover:bg-red-900/50 hover:text-red-300 mt-6' });
    }

    return (
        <>
            {/* Mobile Overlay */}
            <div
                className={clsx("fixed inset-0 bg-secondary-900/50 backdrop-blur-sm z-40 md:hidden transition-opacity", isOpen ? "opacity-100 block" : "opacity-0 hidden")}
                onClick={onClose}
            ></div>

            {/* Sidebar */}
            <aside className={clsx(
                "fixed inset-y-0 left-0 z-50 w-72 bg-secondary-900 text-white transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0 flex flex-col shadow-xl",
                isOpen ? "translate-x-0" : "-translate-x-full"
            )}>
                {/* Brand */}
                <div className="h-20 flex items-center px-8 border-b border-gray-800 bg-secondary-950">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary-600 rounded-lg">
                            <Wallet className="w-6 h-6 text-white" />
                        </div>
                        <h1 className="text-xl font-display font-bold tracking-tight text-white">FundCircle</h1>
                    </div>
                    <button onClick={onClose} className="md:hidden ml-auto p-1 text-gray-400 hover:text-white">
                        <X size={24} />
                    </button>
                </div>

                {/* Nav */}
                <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto custom-scrollbar">
                    <p className="px-4 text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Menu</p>
                    {links.map((link) => (
                        <NavLink
                            key={link.to}
                            to={link.to}
                            onClick={() => window.innerWidth < 768 && onClose()}
                            className={({ isActive }) => clsx(
                                "flex items-center px-4 py-3 rounded-xl transition-all duration-200 group font-medium",
                                link.className || (isActive
                                    ? "bg-primary-600 text-white shadow-lg shadow-primary-900/20"
                                    : "text-gray-400 hover:bg-white/5 hover:text-white")
                            )}
                        >
                            <link.icon className={clsx("w-5 h-5 mr-3 transition-colors", ({ isActive }) => isActive ? "text-white" : "text-gray-400 group-hover:text-white")} />
                            {link.label}
                        </NavLink>
                    ))}
                </nav>

                {/* Footer / Logout */}
                <div className="p-4 border-t border-gray-800 bg-secondary-950">
                    <button
                        onClick={logout}
                        className="w-full flex items-center px-4 py-3 text-gray-400 hover:bg-red-500/10 hover:text-red-400 rounded-xl transition-all duration-200 group"
                    >
                        <LogOut className="w-5 h-5 mr-3 group-hover:text-red-400" />
                        <span className="font-medium">Sign Out</span>
                    </button>

                    <div className="mt-4 px-2 flex items-center gap-3 opacity-60">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary-500 to-primary-700 flex items-center justify-center text-xs font-bold">
                            {user.name.charAt(0)}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-white truncate">{user.name}</p>
                            <p className="text-xs text-gray-500 truncate">{user.email}</p>
                        </div>
                    </div>
                </div>
            </aside>
        </>
    );
};

export default Sidebar;
