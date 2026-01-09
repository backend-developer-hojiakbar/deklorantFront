
import React from 'react';
import { Check, CheckCheck, Trash2, X, Bell, Info, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import clsx from 'clsx';

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: 'SUCCESS' | 'WARNING' | 'ERROR' | 'INFO';
}

interface Props {
  notifications: NotificationItem[];
  onMarkAsRead: (id: string) => void;
  onMarkAllRead: () => void;
  onClearAll: () => void;
  onClose: () => void;
  isOpen: boolean;
}

const NotificationsPanel: React.FC<Props> = ({ notifications, onMarkAsRead, onMarkAllRead, onClearAll, onClose, isOpen }) => {
  if (!isOpen) return null;

  const safeNotifications = notifications || [];
  const unreadCount = safeNotifications.filter(n => !n.read).length;

  const getIcon = (type: string) => {
    switch (type) {
      case 'SUCCESS': return <CheckCircle size={18} className="text-emerald-500" />;
      case 'WARNING': return <AlertTriangle size={18} className="text-amber-500" />;
      case 'ERROR': return <XCircle size={18} className="text-red-500" />;
      default: return <Info size={18} className="text-blue-500" />;
    }
  };

  return (
    <>
      {/* Backdrop for mobile */}
      <div className="fixed inset-0 z-30 bg-transparent md:hidden" onClick={onClose}></div>

      <div className="absolute top-16 right-2 md:right-20 z-40 w-[90vw] md:w-[380px] bg-white/90 backdrop-blur-xl rounded-[1.5rem] shadow-2xl border border-white/50 animate-in fade-in zoom-in-95 origin-top-right overflow-hidden flex flex-col max-h-[80vh]">
        
        {/* Header */}
        <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-white/50">
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-slate-800">Bildirishnomalar</h3>
            {unreadCount > 0 && (
              <span className="bg-red-500 text-white text-[10px] px-2 py-0.5 rounded-full font-bold animate-pulse">
                {unreadCount} yangi
              </span>
            )}
          </div>
          <div className="flex items-center gap-1">
            {safeNotifications.length > 0 && (
                <button 
                    onClick={onMarkAllRead} 
                    className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors text-[10px] font-bold flex items-center gap-1"
                    title="Hammasini o'qilgan deb belgilash"
                >
                    <CheckCheck size={14}/> O'qildi
                </button>
            )}
            <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg">
              <X size={16} />
            </button>
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-1">
          {safeNotifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-slate-400">
              <Bell size={40} className="mb-2 opacity-20" />
              <p className="text-sm font-medium">Bildirishnomalar yo'q</p>
            </div>
          ) : (
            safeNotifications.map((item) => (
              <div 
                key={item.id} 
                onClick={() => !item.read && onMarkAsRead(item.id)}
                className={clsx(
                  "relative p-3 rounded-xl transition-all cursor-pointer border group",
                  item.read 
                    ? "bg-white border-transparent hover:bg-slate-50" 
                    : "bg-blue-50/50 border-blue-100 hover:bg-blue-50"
                )}
              >
                <div className="flex gap-3">
                  <div className={clsx("mt-1 p-1.5 rounded-lg shrink-0 h-fit", item.read ? "bg-slate-50" : "bg-white shadow-sm")}>
                    {getIcon(item.type)}
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-start">
                      <h4 className={clsx("text-sm font-bold leading-tight mb-1", item.read ? "text-slate-600" : "text-slate-900")}>
                        {item.title}
                      </h4>
                      <span className="text-[10px] text-slate-400 font-medium whitespace-nowrap ml-2">{item.time}</span>
                    </div>
                    <p className={clsx("text-xs leading-relaxed", item.read ? "text-slate-400" : "text-slate-600")}>
                      {item.message}
                    </p>
                  </div>
                </div>
                
                {/* Actions on hover */}
                {!item.read && (
                    <div className="absolute top-1/2 right-3 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                            onClick={(e) => { e.stopPropagation(); onMarkAsRead(item.id); }}
                            className="p-1.5 bg-white shadow-sm border border-slate-100 rounded-full text-blue-600 hover:scale-110 transition-transform"
                            title="O'qilgan deb belgilash"
                        >
                            <Check size={12}/>
                        </button>
                    </div>
                )}
                {!item.read && (
                    <div className="absolute top-3 right-3 w-2 h-2 bg-blue-500 rounded-full group-hover:opacity-0 transition-opacity"></div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {safeNotifications.length > 0 && (
          <div className="p-3 border-t border-slate-100 bg-slate-50/50 flex justify-center">
            <button 
                onClick={onClearAll}
                className="text-xs font-bold text-slate-400 hover:text-red-500 flex items-center gap-1 transition-colors"
            >
              <Trash2 size={14} /> Tarixni tozalash
            </button>
          </div>
        )}
      </div>
    </>
  );
};

export default NotificationsPanel;
