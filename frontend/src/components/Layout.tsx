import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar from './Sidebar';

export const Layout: React.FC = () => {
  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-white select-none">
      {/* Top Navbar */}
      <Navbar />

      <div className="flex h-[calc(100vh-5rem)] w-full overflow-hidden">
        {/* Left Navigation Sidebar */}
        <Sidebar />

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto bg-gray-50/30 px-8 py-8">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};
export default Layout;
