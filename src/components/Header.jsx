// src/components/Header.jsx
import React from 'react';
import { Menu, Bell, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Header = ({ onMenuClick }) => {
    const { user } = useAuth();
    const currentDate = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

    return (
        <header className="h-20 glass sticky top-0 z-30 flex items-center justify-between px-6 sm:px-8 border-b border-gray-200/50">
            <div className="flex items-center gap-4">
                <button onClick={onMenuClick} className="md:hidden p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors">
                    <Menu size={24} />
                </button>

                <div className="hidden sm:block">
                    <h2 className="text-2xl font-display font-bold text-secondary-900 leading-tight">
                        Welcome back, {user ? user.name.split(' ')[0] : 'Guest'}
                    </h2>
                    <p className="text-sm text-gray-500">{currentDate}</p>
                </div>
            </div>

            <div className="flex items-center gap-4">
                {/* Search Bar - Hidden on small screens */}
                <div className="hidden md:flex items-center bg-gray-100 rounded-full px-4 py-2 w-64 border border-transparent focus-within:border-primary-300 focus-within:bg-white transition-all">
                    <Search className="w-4 h-4 text-gray-400 mr-2" />
                    <input
                        type="text"
                        placeholder="Search..."
                        className="bg-transparent border-none outline-none text-sm w-full text-gray-700 placeholder-gray-400"
                    />
                </div>

                <button className="p-2 relative text-gray-500 hover:bg-gray-100 rounded-full transition-colors">
                    <Bell size={20} />
                    <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white"></span>
                </button>

                <div className="sm:hidden">
                    {/* Simplified mobile header info */}
                    <div className="h-8 w-8 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center font-bold text-sm">
                        {user ? user.name.charAt(0) : 'G'}
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;
