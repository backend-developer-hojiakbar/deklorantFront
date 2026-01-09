
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { register as authRegister } from '../services/authService';
import { Phone, Lock, Eye, EyeOff, CheckCircle, UserPlus, XCircle } from 'lucide-react';
import clsx from 'clsx';

const Register = () => {
  const [phone, setPhone] = useState('+998');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  // Password Strength Logic
  const hasMinLen = password.length >= 8;
  const hasUpper = /[A-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const isStrong = hasMinLen && hasUpper && hasNumber;

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isStrong || password !== confirmPassword) return;

    setIsLoading(true);
    try {
      // Split phone number to get first name and last name (using phone as first name for demo)
      const firstName = phone.replace('+', '').replace(/\D/g, '').substring(0, 8) || 'User';
      
      await authRegister({
        phone,
        password,
        first_name: firstName,
        last_name: 'Registered',
      });
      
      // After successful registration, try to login
      const loginSuccess = await login(phone, password);
      if (loginSuccess) {
        navigate('/');
      } else {
        alert('Registration successful but login failed. Please try logging in manually.');
        navigate('/login');
      }
    } catch (error) {
      console.error('Registration failed:', error);
      alert('Registration failed. Please check your details and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f2f6ff] p-4 relative overflow-hidden">
      
      <div className="w-full max-w-md bg-white/80 backdrop-blur-xl rounded-[2.5rem] shadow-2xl border border-white p-8 relative z-10 animate-in fade-in slide-in-from-bottom-8 duration-500">
        
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-white border-2 border-slate-100 rounded-2xl mx-auto flex items-center justify-center text-blue-600 shadow-sm mb-4">
            <UserPlus size={32} />
          </div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight">Ro'yxatdan O'tish</h1>
          <p className="text-slate-500 text-sm font-medium">Smart Customs platformasiga qo'shiling</p>
        </div>

        <form onSubmit={handleRegister} className="space-y-4">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase ml-2">Telefon Raqam</label>
            <div className="relative">
              <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="tel" 
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pl-10 pr-4 font-bold text-slate-700 outline-none focus:border-blue-500 focus:bg-white transition-all"
                required
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase ml-2">Parol</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pl-10 pr-10 font-bold text-slate-700 outline-none focus:border-blue-500 focus:bg-white transition-all"
                required
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            
            {/* Strength Indicators */}
            <div className="grid grid-cols-3 gap-2 mt-2 px-1">
                <div className={clsx("h-1 rounded-full transition-all", hasMinLen ? "bg-emerald-500" : "bg-slate-200")}></div>
                <div className={clsx("h-1 rounded-full transition-all", hasUpper ? "bg-emerald-500" : "bg-slate-200")}></div>
                <div className={clsx("h-1 rounded-full transition-all", hasNumber ? "bg-emerald-500" : "bg-slate-200")}></div>
            </div>
            <p className="text-[10px] text-slate-400 px-1 mt-1">Kamida 8 belgi, Katta harf va Raqam</p>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase ml-2">Parolni Tasdiqlang</label>
            <input 
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className={clsx(
                  "w-full bg-slate-50 border rounded-xl py-3 px-4 font-bold text-slate-700 outline-none transition-all",
                  confirmPassword && password !== confirmPassword ? "border-red-300 bg-red-50" : "border-slate-200 focus:border-blue-500 focus:bg-white"
              )}
              required
            />
            {confirmPassword && password !== confirmPassword && (
                <p className="text-[10px] text-red-500 font-bold px-1 flex items-center gap-1"><XCircle size={10}/> Parollar mos kelmadi</p>
            )}
          </div>

          <button 
            type="submit" 
            disabled={isLoading || !isStrong || password !== confirmPassword}
            className="w-full mt-4 bg-blue-600 text-white py-3.5 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/30 disabled:opacity-50 disabled:shadow-none"
          >
            {isLoading ? "Yaratilmoqda..." : "Hisob Yaratish"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-slate-500 text-sm font-medium">
            Allaqachon a'zomisiz?{' '}
            <Link to="/login" className="text-blue-600 font-bold hover:underline">
              Kirish
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
