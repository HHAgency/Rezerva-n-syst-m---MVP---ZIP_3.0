import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom'; // Using HashRouter in App
import { Calendar, Users, Settings, LogOut, LayoutDashboard, Bell, CheckCircle } from 'lucide-react';

export const AdminLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  
  const notificationRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const handleLogout = () => {
      // In a real app, clear tokens here
      navigate('/login');
  };

  const navItems = [
    { path: '/admin', label: 'Přehled', icon: <LayoutDashboard size={20} /> },
    { path: '/admin/calendar', label: 'Kalendář', icon: <Calendar size={20} /> },
    { path: '/admin/services', label: 'Služby', icon: <Users size={20} /> },
    { path: '/admin/settings', label: 'Nastavení', icon: <Settings size={20} /> },
    { path: '/widget-demo', label: 'Náhled Widgetu', icon: <Users size={20} /> },
  ];

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
        if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
            setShowNotifications(false);
        }
        if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
            setShowProfile(false);
        }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
        document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col md:flex-row font-sans">
      {/* Sidebar */}
      <aside className="bg-slate-900 text-white w-full md:w-64 flex-shrink-0 flex flex-col">
        <div className="p-6 border-b border-slate-800">
          <Link to="/admin" className="block">
            <h1 className="text-xl font-bold">Booking<span className="text-blue-400">Saas</span></h1>
            <p className="text-xs text-slate-400 mt-1">Administrace</p>
          </Link>
        </div>
        <nav className="p-4 space-y-2 flex-1">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center px-4 py-3 rounded-lg transition-colors ${
                  isActive ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                <span className="mr-3">{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-slate-800">
          <button 
            onClick={handleLogout}
            className="flex items-center text-slate-400 hover:text-white transition-colors w-full px-4 py-2"
          >
            <LogOut size={20} className="mr-3" />
            Odhlásit se
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <header className="bg-white border-b border-gray-200 px-8 py-4 flex justify-end items-center sticky top-0 z-20">
             {/* Notification Bell */}
             <div className="relative mr-6" ref={notificationRef}>
                <div 
                    className="cursor-pointer text-gray-600 hover:text-blue-600 transition-colors relative"
                    onClick={() => setShowNotifications(!showNotifications)}
                >
                    <Bell size={24} />
                    <span className="absolute top-0 right-0 block h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-white"></span>
                </div>
                
                {showNotifications && (
                    <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-xl border border-gray-100 z-50 overflow-hidden">
                        <div className="p-3 border-b bg-gray-50 font-semibold text-gray-700">Notifikace</div>
                        <div className="max-h-64 overflow-y-auto">
                            <div className="p-3 hover:bg-gray-50 border-b last:border-0 cursor-pointer">
                                <div className="flex items-start">
                                    <div className="bg-green-100 p-1 rounded-full mr-2"><CheckCircle size={14} className="text-green-600"/></div>
                                    <div>
                                        <p className="text-sm font-medium text-gray-800">Nová rezervace: Jan Novák</p>
                                        <p className="text-xs text-gray-500 mt-1">Dnes, 09:30</p>
                                    </div>
                                </div>
                            </div>
                            <div className="p-3 hover:bg-gray-50 border-b last:border-0 cursor-pointer">
                                <div className="flex items-start">
                                    <div className="bg-blue-100 p-1 rounded-full mr-2"><Calendar size={14} className="text-blue-600"/></div>
                                    <div>
                                        <p className="text-sm font-medium text-gray-800">Zítra máte 4 rezervace</p>
                                        <p className="text-xs text-gray-500 mt-1">Včera, 18:00</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="p-2 text-center border-t bg-gray-50">
                            <button className="text-xs text-blue-600 hover:underline">Označit vše jako přečtené</button>
                        </div>
                    </div>
                )}
             </div>

             {/* User Profile */}
             <div className="relative" ref={profileRef}>
                 <div 
                    className="flex items-center cursor-pointer"
                    onClick={() => setShowProfile(!showProfile)}
                 >
                     <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-800 font-bold text-sm hover:ring-2 ring-blue-200 transition-all">
                         A
                     </div>
                 </div>

                 {showProfile && (
                     <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl border border-gray-100 z-50 overflow-hidden">
                         <div className="p-4 border-b">
                             <p className="font-bold text-gray-800">Admin Uživatel</p>
                             <p className="text-xs text-gray-500">admin@pneuservis.cz</p>
                         </div>
                         <nav className="py-1">
                             <Link to="/admin/settings" className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-blue-600">
                                 <Settings size={16} className="mr-2"/> Nastavení
                             </Link>
                             <div className="border-t my-1"></div>
                             <button 
                                onClick={handleLogout}
                                className="flex w-full items-center px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                             >
                                 <LogOut size={16} className="mr-2"/> Odhlásit se
                             </button>
                         </nav>
                     </div>
                 )}
             </div>
        </header>
        <div className="p-6 md:p-8 max-w-5xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
};