import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';

const Layout: React.FC = () => {
    return (
        <div className="min-h-screen bg-gray-50 flex font-sans">
            <Sidebar />
            <main className="flex-1 p-8 ml-64">
                <Outlet />
            </main>
        </div>
    );
};

export default Layout;