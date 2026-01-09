
import React, { useState } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import NewDeclaration from './pages/NewDeclaration';
import SmartClassification from './pages/SmartClassification';
import IncotermsGuide from './pages/IncotermsGuide';
import DocumentGenerator from './pages/DocumentGenerator';
import Settings from './pages/Settings';
import CustomsCalculator from './pages/CustomsCalculator';
import Login from './pages/Login';
import Register from './pages/Register';
import GlobalAssistant from './components/GlobalAssistant';
import NotificationsPanel, { NotificationItem } from './components/NotificationsPanel';
import { Bell, Search, Menu, Globe, Zap, Heart, ShieldCheck, CreditCard, X } from 'lucide-react';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};

const TopBanner = () => (
  <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-purple-700 text-white text-[10px] md:text-xs font-bold py-2 px-4 text-center z-50 relative shadow-sm flex items-center justify-center gap-2">
    <span className="bg-white/20 px-2 py-0.5 rounded text-[9px] uppercase tracking-wider">New 2025</span>
    <span>🎉 2025-yilgi yangi bojxona stavkalari tizimga yuklandi!</span>
  </div>
);

// MOCK NOTIFICATIONS
const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  { id: '1', title: 'To\'lov Tasdiqlandi', message: 'Invoys #INV-8821 uchun 12.5 mln UZS bojxona to\'lovi qabul qilindi.', time: 'Hozirgina', read: false, type: 'SUCCESS' },
  { id: '2', title: 'Deklaratsiya Rad Etildi', message: '#D-4421 deklaratsiyasida tovar kodi (TIF TN) noto\'g\'ri ko\'rsatilgan.', time: '10 daqiqa oldin', read: false, type: 'ERROR' },
  { id: '3', title: 'Yangi Kurslar', message: 'Bojxona valyuta kurslari yangilandi. USD: 12,850.00 UZS', time: 'Bugun, 09:00', read: true, type: 'INFO' },
  { id: '4', title: 'Sertifikat Muddati', message: '"Muvofiqlik sertifikati" muddati 3 kunda tugaydi.', time: 'Kecha', read: true, type: 'WARNING' },
];

const AppLayout = () => {
  const { user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  
  // Notification State
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleMarkAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const handleMarkAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const handleClearAll = () => {
    setNotifications([]);
    setIsNotifOpen(false);
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#f2f6ff]">
      {/* Mobile Sidebar Overlay */}
      <div 
        className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden transition-opacity duration-300 ${mobileMenuOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={() => setMobileMenuOpen(false)}
      />

      <div className={`fixed inset-y-0 left-0 z-50 h-full w-72 transition-transform duration-300 ease-out md:static md:translate-x-0 ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
         <Sidebar closeMobile={() => setMobileMenuOpen(false)}/>
      </div>
      
      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-full relative min-w-0 bg-[#f2f6ff]">
        <TopBanner />
        
        {/* Header */}
        <header className="h-16 px-4 md:px-8 flex items-center justify-between bg-white/70 backdrop-blur-xl border-b border-white/50 z-30 shrink-0 sticky top-0" title="Yuqori boshqaruv paneli">
          <div className="flex items-center gap-3 w-full md:w-auto">
              <button onClick={() => setMobileMenuOpen(true)} className="md:hidden p-2 -ml-2 text-slate-600 hover:bg-white/50 rounded-lg transition-colors">
                  <Menu size={24}/>
              </button>

              <div className="relative w-full md:w-80 group hidden md:block">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-hover:text-blue-600 transition-colors" size={18}/>
                  <input 
                      type="text" 
                      placeholder="Qidiruv (ID, Kod, Hamkor)..." 
                      className="w-full bg-white/50 hover:bg-white focus:bg-white border border-transparent hover:border-slate-200 focus:border-blue-500 rounded-2xl py-2.5 pl-11 pr-4 text-sm outline-none transition-all shadow-sm focus:shadow-md font-medium text-slate-700 placeholder:text-slate-400"
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 flex gap-1">
                      <span className="text-[10px] bg-slate-100 text-slate-400 px-1.5 py-0.5 rounded border border-slate-200">⌘K</span>
                  </div>
              </div>
              <h1 className="md:hidden text-lg font-black bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Smart Customs</h1>
          </div>

          <div className="flex items-center gap-2 md:gap-6 pl-2 relative">
            {/* Notification Bell */}
            <button 
                onClick={() => setIsNotifOpen(!isNotifOpen)}
                className={`relative p-2.5 rounded-xl transition-all ${isNotifOpen ? 'bg-blue-100 text-blue-600' : 'hover:bg-white/80 text-slate-500 hover:text-blue-600'}`}
            >
               <Bell size={20} />
               {unreadCount > 0 && (
                   <span className="absolute top-2.5 right-3 w-2 h-2 bg-red-500 rounded-full border border-white animate-pulse"></span>
               )}
            </button>

            {/* Notifications Panel */}
            <NotificationsPanel 
                isOpen={isNotifOpen}
                notifications={notifications}
                onClose={() => setIsNotifOpen(false)}
                onMarkAsRead={handleMarkAsRead}
                onMarkAllRead={handleMarkAllRead}
                onClearAll={handleClearAll}
            />
            
            <div className="flex items-center gap-3 pl-2 md:pl-4 border-l border-slate-300/50">
              <div className="text-right hidden lg:block">
                <p className="text-sm font-bold text-slate-800 leading-tight">{user?.firstName} {user?.lastName}</p>
                <div className="flex items-center justify-end gap-1">
                   <ShieldCheck size={10} className="text-emerald-500"/>
                   <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">{user?.plan === 'free' ? 'Promo' : 'Pro A\'zo'}</p>
                </div>
              </div>
              <div className="w-9 h-9 md:w-10 md:h-10 bg-gradient-to-tr from-blue-600 to-purple-600 p-[2px] rounded-full shadow-lg shadow-blue-500/20 cursor-pointer hover:scale-105 transition-transform">
                  <div className="w-full h-full bg-white rounded-full flex items-center justify-center overflow-hidden">
                      {user?.avatar ? (
                         <img src={`https://ui-avatars.com/api/?name=${user.firstName}+${user.lastName}&background=random`} alt="User" className="w-full h-full object-cover"/>
                      ) : (
                         <span className="font-bold text-sm text-blue-700">U</span>
                      )}
                  </div>
              </div>
            </div>
          </div>
        </header>

        {/* Router Outlet */}
        <div className="flex-1 overflow-hidden relative flex flex-col min-h-0">
          <div className="flex-1 overflow-y-auto custom-scrollbar p-2 md:p-4 flex flex-col">
              <div className="flex-1 min-h-0 pb-4">
                <Routes>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/new-declaration" element={<NewDeclaration />} />
                  <Route path="/smart-classification" element={<SmartClassification />} />
                  <Route path="/customs-calculator" element={<CustomsCalculator />} />
                  <Route path="/incoterms" element={<IncotermsGuide />} />
                  <Route path="/document-generator" element={<DocumentGenerator />} />
                  <Route path="/settings" element={<Settings />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </div>
              
              {/* BRANDED FOOTER 2025 - Redesigned */}
              <footer className="mt-auto py-6 px-4 print:hidden shrink-0">
                  <div className="max-w-4xl mx-auto">
                      <div className="relative glass-card rounded-2xl p-1 overflow-hidden border border-white/40 shadow-lg">
                          <div className="absolute inset-0 bg-gradient-to-r from-blue-50/50 via-white/50 to-purple-50/50 backdrop-blur-xl z-0"></div>
                          
                          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between px-6 py-4 gap-4 md:gap-0">
                              
                              {/* Copyright */}
                              <div className="flex items-center gap-2">
                                  <div className="w-2 h-2 rounded-full bg-slate-300"></div>
                                  <span className="text-xs font-semibold text-slate-500 tracking-wide">
                                      &copy; 2025 Smart Customs Platform
                                  </span>
                              </div>

                              {/* Credits */}
                              <div className="flex flex-col md:flex-row items-center gap-4 md:gap-6">
                                  <div className="flex items-center gap-2">
                                      <span className="text-[9px] md:text-[10px] font-bold text-slate-400 uppercase tracking-wider">Ishlab Chiqaruvchi</span>
                                      <a href="https://cdcgroup.uz" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 group bg-white/50 px-3 py-1.5 rounded-xl hover:bg-white transition-all shadow-sm hover:shadow-md">
                                          <Globe size={14} className="text-blue-500 group-hover:animate-spin-slow"/>
                                          <span className="text-xs font-black text-slate-700 group-hover:text-blue-600 transition-colors">CDCGroup</span>
                                      </a>
                                  </div>

                                  <div className="w-px h-3 bg-slate-300 hidden md:block"></div>

                                  <div className="flex items-center gap-2">
                                      <span className="text-[9px] md:text-[10px] font-bold text-slate-400 uppercase tracking-wider">Qo'llab Quvvatlovchi</span>
                                      <a href="https://cdcgroup.uz" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 group bg-white/50 px-3 py-1.5 rounded-xl hover:bg-white transition-all shadow-sm hover:shadow-md">
                                          <Heart size={14} className="text-pink-500 group-hover:fill-pink-500 transition-all"/>
                                          <span className="text-xs font-black text-slate-700 group-hover:text-pink-600 transition-colors">CraDev Company</span>
                                      </a>
                                  </div>
                              </div>
                              
                          </div>
                      </div>
                  </div>
              </footer>
          </div>
        </div>
        
        {/* Global Floating Assistant */}
        <GlobalAssistant />

      </main>
    </div>
  );
};

const App = () => {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route 
          path="/*" 
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          } 
        />
      </Routes>
    </Router>
  );
};

export default App;
