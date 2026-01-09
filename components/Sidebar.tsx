import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, MessageSquareText, FileText, HelpCircle, Settings, Calculator, BookOpen, X, ChevronRight } from 'lucide-react';
import clsx from 'clsx';

interface SidebarProps {
  closeMobile?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ closeMobile }) => {
  const navItems = [
    { name: 'Bosh sahifa', icon: LayoutDashboard, path: '/', desc: 'Dashboard' },
    { name: 'AI Deklarant', icon: MessageSquareText, path: '/new-declaration', desc: 'Deklaratsiya' },
    { name: 'Smart Klassifikator', icon: BookOpen, path: '/smart-classification', desc: 'TIF TN Kod' },
    { name: 'Bojxona Kalkulyatori', icon: Calculator, path: '/customs-calculator', desc: 'Hisob-kitob' },
    { name: 'Hujjat Generator', icon: FileText, path: '/document-generator', desc: 'Hujjatlar' },
    { name: 'Incoterms Gid', icon: HelpCircle, path: '/incoterms', desc: 'Qoidalar' },
    { name: 'Sozlamalar', icon: Settings, path: '/settings', desc: 'Profil va To\'lov' },
  ];

  return (
    <div className="w-72 md:w-64 h-full flex flex-col bg-white/95 md:bg-white/40 backdrop-blur-2xl border-r border-white/50 print:hidden shadow-2xl md:shadow-none">
      {/* Header */}
      <div className="p-5 pb-2 relative z-10 flex items-center justify-between" title="Ilova nomi">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-white/40 to-transparent pointer-events-none"></div>
        <div className="flex items-center gap-2 pl-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-black text-sm">SC</div>
            <h1 className="text-xl font-black bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent tracking-tight">
            Smart Customs
            </h1>
        </div>
        <button onClick={closeMobile} className="md:hidden p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
           <X size={20}/>
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 space-y-2 overflow-y-auto pb-2 custom-scrollbar pt-4" title="Bo'limlar ro'yxati">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            onClick={closeMobile}
            className={({ isActive }) =>
              clsx(
                'flex items-center gap-3 px-4 py-3.5 rounded-[1.2rem] transition-all duration-300 group relative overflow-hidden',
                isActive
                  ? 'bg-white shadow-lg shadow-blue-200/50 text-blue-600 font-bold'
                  : 'text-slate-500 hover:bg-white/60 hover:text-slate-800 font-medium'
              )
            }
          >
            {({ isActive }) => (
              <>
                 <div className={clsx("absolute inset-0 opacity-0 transition-opacity duration-500 bg-gradient-to-r from-blue-50 to-transparent", isActive ? "opacity-100" : "group-hover:opacity-50")}></div>
                 <item.icon 
                    size={22} 
                    strokeWidth={isActive ? 2.5 : 2}
                    className={clsx("relative z-10 transition-transform duration-300 shrink-0", isActive ? "scale-110" : "group-hover:scale-110")} 
                 />
                 <div className="relative z-10 flex flex-col">
                    <span className="text-[13px] tracking-wide leading-none">{item.name}</span>
                 </div>
                 {isActive && <div className="absolute right-3 w-1.5 h-1.5 rounded-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]"></div>}
                 {!isActive && <ChevronRight size={14} className="absolute right-3 text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity"/>}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Status Footer */}
      <div className="p-4 mt-auto relative" title="Tizim holati">
        <div className="bg-gradient-to-br from-slate-900 to-slate-800 border border-slate-700 p-4 rounded-[1.5rem] shadow-lg flex items-center gap-3 text-white">
          <div className="relative shrink-0">
             <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse relative z-10"></div>
             <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 absolute top-0 left-0 animate-ping opacity-75"></div>
          </div>
          <div>
             <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider leading-none mb-0.5">Tizim Holati</p>
             <p className="text-[11px] font-bold text-emerald-400 leading-none">Barqaror v2.5</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;