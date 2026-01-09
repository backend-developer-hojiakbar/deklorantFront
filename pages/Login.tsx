
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Phone, Lock, Eye, EyeOff, ArrowRight, ShieldCheck, FileText, Briefcase, Globe, Truck, ArrowLeft } from 'lucide-react';
import clsx from 'clsx';

const Login = () => {
  // State for View Mode: 'roles' (selection) or 'login' (form)
  const [view, setView] = useState<'roles' | 'login'>('roles');
  
  const [phone, setPhone] = useState('+998948788878');
  const [password, setPassword] = useState('Xazratbro0912');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      const loginSuccess = await login(phone, password);
      if (loginSuccess) {
        navigate('/');
      } else {
        alert('Login failed. Please check your credentials.');
      }
    } catch (error) {
      console.error('Login error:', error);
      alert('Login failed. Please check your credentials and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Helper component for Role Cards
  const RoleCard = ({ icon: Icon, label, disabled, fullWidth, onClick }: any) => (
    <div 
      onClick={!disabled ? onClick : undefined}
      className={clsx(
        "relative overflow-hidden p-4 rounded-2xl border transition-all duration-300 flex flex-col items-center justify-center gap-3 group",
        fullWidth ? "col-span-3" : "col-span-1",
        disabled 
          ? "bg-slate-50 border-slate-100 opacity-60 cursor-not-allowed grayscale" 
          : "bg-white border-slate-200 hover:border-blue-500 hover:shadow-lg hover:shadow-blue-500/20 cursor-pointer hover:-translate-y-1"
      )}
    >
      <div className={clsx(
        "w-12 h-12 rounded-xl flex items-center justify-center transition-colors",
        disabled ? "bg-slate-200 text-slate-400" : "bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white"
      )}>
        <Icon size={24} />
      </div>
      <span className={clsx(
        "font-bold text-xs uppercase tracking-wide",
        disabled ? "text-slate-400" : "text-slate-700 group-hover:text-blue-700"
      )}>
        {label}
      </span>
      
      {/* Lock Overlay for Disabled */}
      {disabled && (
        <div className="absolute top-2 right-2 text-slate-300">
          <Lock size={14} />
        </div>
      )}
      
      {/* Active Indicator */}
      {!disabled && (
        <div className="absolute inset-0 border-2 border-blue-500 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f2f6ff] p-4 relative overflow-hidden">
      
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-500/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      <div className="w-full max-w-md bg-white/80 backdrop-blur-xl rounded-[2.5rem] shadow-2xl border border-white p-8 relative z-10 animate-in fade-in zoom-in-95 duration-500">
        
        {/* --- STEP 1: ROLE SELECTION --- */}
        {view === 'roles' && (
          <div className="animate-in fade-in slide-in-from-left-8 duration-300">
            <div className="text-center mb-8">
              <h1 className="text-2xl font-black text-slate-800 tracking-tight mb-2">Platformaga Kirish</h1>
              <p className="text-slate-500 font-medium text-sm">Foydalanuvchi turini tanlang</p>
            </div>

            <div className="grid grid-cols-3 gap-4">
              {/* Row 1: 3 items side-by-side */}
              <RoleCard 
                icon={FileText} 
                label="Deklarant" 
                onClick={() => setView('login')} 
              />
              <RoleCard 
                icon={Briefcase} 
                label="Broker" 
                disabled 
              />
              <RoleCard 
                icon={Globe} 
                label="Xitoy" 
                disabled 
              />
              
              {/* Row 2: 1 item full width */}
              <RoleCard 
                icon={Truck} 
                label="Logistika" 
                disabled 
                fullWidth 
              />
            </div>

            <p className="text-center text-[10px] text-slate-400 mt-6 font-medium">
              * Qulflangan bo'limlar tez orada ishga tushadi
            </p>
          </div>
        )}

        {/* --- STEP 2: LOGIN FORM --- */}
        {view === 'login' && (
          <div className="animate-in fade-in slide-in-from-right-8 duration-300">
            <button 
              onClick={() => setView('roles')}
              className="absolute top-8 left-8 text-slate-400 hover:text-slate-600 transition-colors"
            >
              <ArrowLeft size={24} />
            </button>

            <div className="text-center mb-8 pt-2">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl mx-auto flex items-center justify-center text-white shadow-lg shadow-blue-500/30 mb-4">
                <ShieldCheck size={32} />
              </div>
              <h1 className="text-3xl font-black text-slate-800 tracking-tight mb-2">Xush Kelibsiz!</h1>
              <p className="text-slate-500 font-medium">Smart Customs UZ tizimiga kiring</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase ml-2">Telefon Raqam</label>
                <div className="relative group">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={20} />
                  <input 
                    type="tel" 
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-12 pr-4 font-bold text-slate-700 outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 transition-all"
                    placeholder="+998 90 123 45 67"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase ml-2">Parol</label>
                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={20} />
                  <input 
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-12 pr-12 font-bold text-slate-700 outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 transition-all"
                    placeholder="••••••••"
                    required
                  />
                  <button 
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              <button 
                type="submit" 
                disabled={isLoading}
                className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold text-lg hover:bg-slate-800 transition-all transform active:scale-95 shadow-xl shadow-slate-900/20 flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    Kirish...
                  </>
                ) : (
                  <>
                    Tizimga Kirish <ArrowRight size={20} />
                  </>
                )}
              </button>
            </form>

            <div className="mt-8 text-center">
              <p className="text-slate-500 font-medium">
                Hisobingiz yo'qmi?{' '}
                <Link to="/register" className="text-blue-600 font-bold hover:underline">
                  Ro'yxatdan o'tish
                </Link>
              </p>
            </div>
            
            <div className="mt-8 pt-6 border-t border-slate-100">
              <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-3 text-center">
                  <span className="text-[10px] uppercase font-black text-emerald-600 block mb-1">Maxsus Aksiya</span>
                  <p className="text-xs font-bold text-emerald-800">31-Dekabrgacha barcha xizmatlar BEPUL!</p>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default Login;
