import React, { PropsWithChildren } from 'react';
import { LayoutDashboard, Package, ShoppingCart, Settings, LogOut, Search, Bell } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

const SidebarItem = ({ icon: Icon, label, path, active }: { icon: any, label: string, path: string, active: boolean }) => (
  <Link
    to={path}
    className={`flex items-center justify-center md:justify-start gap-3 px-3 md:px-4 py-3 rounded-lg transition-colors mb-1 ${
      active 
        ? 'bg-blue-600 text-white shadow-md' 
        : 'text-slate-400 hover:bg-slate-800 hover:text-white'
    }`}
  >
    <Icon size={20} className="shrink-0" />
    <span className="font-medium text-sm hidden md:block">{label}</span>
  </Link>
);

export const Layout = ({ children }: PropsWithChildren) => {
  const location = useLocation();

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-20 md:w-64 bg-slate-900 text-white flex flex-col h-full shrink-0 transition-all duration-300">
        <div className="h-20 flex items-center justify-center md:justify-start md:px-6 border-b border-slate-800 gap-3">
          <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center font-bold text-lg shrink-0">N</div>
          <span className="text-xl font-bold tracking-tight hidden md:block">NexusAdmin</span>
        </div>

        <nav className="flex-1 p-2 md:p-4 overflow-y-auto">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4 px-2 hidden md:block">Main Menu</div>
          <SidebarItem icon={LayoutDashboard} label="Dashboard" path="/" active={location.pathname === '/'} />
          <SidebarItem icon={Package} label="Products" path="/products" active={location.pathname === '/products'} />
          <SidebarItem icon={ShoppingCart} label="Orders" path="/orders" active={location.pathname === '/orders'} />
          
          <div className="my-4 border-t border-slate-800 md:hidden"></div>
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4 mt-8 px-2 hidden md:block">System</div>
          <SidebarItem icon={Settings} label="Settings" path="/settings" active={location.pathname === '/settings'} />
        </nav>

        <div className="p-4 border-t border-slate-800">
          <button className="flex items-center justify-center md:justify-start gap-3 px-0 md:px-4 py-3 w-full text-slate-400 hover:text-white transition-colors rounded-lg hover:bg-slate-800">
            <LogOut size={20} className="shrink-0" />
            <span className="font-medium text-sm hidden md:block">Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 md:px-8 sticky top-0 z-10">
          <div className="flex items-center gap-4 flex-1 md:flex-none md:w-96 mr-4">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder="Global search (Cmd + K)" 
                className="w-full pl-10 pr-4 py-2 bg-slate-100 border-none rounded-md text-sm text-slate-700 focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
              />
            </div>
          </div>

          <div className="flex items-center gap-4 md:gap-6 shrink-0">
            <button className="relative text-slate-500 hover:text-slate-700 transition-colors">
              <Bell size={20} />
              <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
            <div className="flex items-center gap-3 pl-4 md:pl-6 border-l border-slate-200">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-600 flex items-center justify-center text-white text-sm font-bold shadow-sm shrink-0">
                AD
              </div>
              <div className="hidden md:block">
                <p className="text-sm font-medium text-slate-700">Admin User</p>
                <p className="text-xs text-slate-400">Super Admin</p>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-auto p-4 md:p-8">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
};