
import React, { useState, useRef, useEffect } from 'react';
import { 
  User, Building2, Key, Bell, Shield, Globe, Database, 
  Save, LogOut, Camera, CheckCircle, AlertTriangle, CreditCard, 
  Smartphone, Mail, Moon, Sun, Monitor, RefreshCw, Briefcase, FileText,
  Lock, Zap, ChevronRight, Fingerprint, Layout, Upload, Check, Image as ImageIcon,
  Crown, Calendar, Clock, Download, X, Trash2, FileWarning, ScanLine
} from 'lucide-react';
import clsx from 'clsx';
import { useAuth } from '../context/AuthContext';
import { SubscriptionPlan } from '../types';
import { analyzeTemplateLayout } from '../services/geminiService';
import { getUserTemplates, uploadUserTemplate } from '../services/apiService';

const PLANS: SubscriptionPlan[] = [
    {
        id: 'pro_6',
        name: '6 Oylik',
        durationMonths: 6,
        monthlyPrice: 99000,
        totalPrice: 594000,
        features: ['AI Deklarant', 'Barcha Shablonlar', '24/7 Support']
    },
    {
        id: 'pro_9',
        name: '9 Oylik',
        durationMonths: 9,
        monthlyPrice: 95000,
        totalPrice: 855000,
        discount: '-5%',
        features: ['Barchasi +', 'Arxiv Saqlash', 'Premium Analitika']
    },
    {
        id: 'pro_12',
        name: '1 Yillik (Yillik)',
        durationMonths: 12,
        monthlyPrice: 89000,
        totalPrice: 1068000,
        discount: '-15%',
        features: ['Barchasi +', 'Shaxsiy Menejer', 'API Access']
    }
];

const Settings = () => {
  const { user, updateUser, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  // Payment State
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentStep, setPaymentStep] = useState(1); // 1: Card, 2: Upload, 3: Success
  const [receiptImage, setReceiptImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Template Upload State
  const templateInputRef = useRef<HTMLInputElement>(null);
  const [uploadingDocKey, setUploadingDocKey] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Feature 19: Dark Mode (UI Toggle only)
  const [darkMode, setDarkMode] = useState(false);

  // Mock Data State
  const [formData, setFormData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    role: 'Bosh Deklarant',
    email: 'jamshid.aliyev@silkroad.uz',
    phone: user?.phone || '',
    
    // Company Data
    companyName: '"Silk Road Logistics" MChJ',
    companyBrand: 'Silk Road',
    stir: '302 881 992',
    director: 'Aliyev J.K.',
    address: 'Toshkent sh., Chilonzor tumani, 5-mavze, 12-uy',
    bankName: 'ATB "KAPITALBANK"',
    mfo: '00445',
    account: '2020 8000 9000 1234 5678',

    // Preferences
    language: 'uz',
    theme: 'light',
    notifications: {
      email: true,
      sms: true,
      push: false,
      customsUpdates: true
    }
  });

  const [userTemplates, setUserTemplates] = useState<any[]>([]);

  // Fetch user templates from backend on mount
  useEffect(() => {
      const fetchUserTemplates = async () => {
          try {
              const templates = await getUserTemplates();
              setUserTemplates(templates);
          } catch (error) {
              console.error('Error fetching user templates:', error);
          }
      };
      
      fetchUserTemplates();
  }, []);

  const handleSave = () => {
    setIsSaving(true);
    // Simulate API call
    setTimeout(() => {
      updateUser({ firstName: formData.firstName, lastName: formData.lastName });
      setIsSaving(false);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    }, 1000);
  };

  const triggerTemplateUpload = (docKey: string) => {
      setUploadingDocKey(docKey);
      setTimeout(() => {
        templateInputRef.current?.click();
      }, 0);
  };

  const handleTemplateFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      
      if (file && uploadingDocKey) {
          // VALIDATION: Check file type specifically
          if (!file.type.startsWith('image/')) {
              alert("Diqqat! Word (.doc, .docx) va PDF fayllar shablon sifatida ishlatilmaydi.\n\nIltimos, firmenniy blankingizni Rasm (JPG yoki PNG) formatida yuklang.");
              if (templateInputRef.current) templateInputRef.current.value = '';
              return;
          }

          // VALIDATION: Size limit (e.g., 4MB to prevent localStorage crash)
          if (file.size > 4 * 1024 * 1024) {
              alert("Fayl hajmi juda katta (Max 4MB). Iltimos, kichikroq rasm yuklang.");
              if (templateInputRef.current) templateInputRef.current.value = '';
              return;
          }

          const reader = new FileReader();
          reader.onloadend = async () => {
              const base64String = reader.result as string;
              
              // Double check content type in base64 string
              if (!base64String.includes('data:image')) {
                   alert("Fayl formati noto'g'ri. Faqat rasmlar qabul qilinadi.");
                   return;
              }

              // SAVE & ANALYZE
              try {
                  setIsAnalyzing(true);
                  // 1. Save Image
                  localStorage.setItem(`template_${uploadingDocKey}`, base64String);
                  
                  // 2. Analyze Layout with Gemini
                  const layout = await analyzeTemplateLayout(base64String);
                  localStorage.setItem(`layout_${uploadingDocKey}`, JSON.stringify(layout));

                  // 3. Upload to backend
                  try {
                      const templateData = {
                          name: `${uploadingDocKey} Template`,
                          description: `Template for ${uploadingDocKey}`,
                          template_type: uploadingDocKey,
                          template_data: { layout },
                          file_url: base64String,
                          is_public: false,
                      };
                      
                      await uploadUserTemplate(templateData);
                      
                      // Refresh templates
                      const templates = await getUserTemplates();
                      setUserTemplates(templates);
                      
                      alert(`${uploadingDocKey} shablon muvaffaqiyatli tahlil qilindi va saqlandi!`);
                  } catch (err) {
                      console.error('Error uploading template to backend:', err);
                      alert('Xatolik yuz berdi. Iltimos qayta urinib ko\'ring.');
                  }
              } catch (err) {
                  alert("Xatolik yuz berdi yoki xotira to'ldi. Iltimos qayta urinib ko'ring.");
              } finally {
                  setIsAnalyzing(false);
              }
          };
          reader.readAsDataURL(file);
      }
      // Reset input
      if (templateInputRef.current) templateInputRef.current.value = '';
  };

  const deleteTemplate = async (docKey: string, e: React.MouseEvent) => {
      e.stopPropagation();
      
      // Find the template to delete
      const templateToDelete = userTemplates.find(t => t.template_type === docKey);
      
      if (templateToDelete) {
          try {
              // In a real implementation, you would make an API call to delete the template
              // await deleteApiData('user-templates', templateToDelete.id);
              
              // For now, just refresh the templates
              const templates = await getUserTemplates();
              setUserTemplates(templates);
              
              alert(`${docKey} shabloni o'chirildi.`);
          } catch (error) {
              console.error('Error deleting template:', error);
              alert('Shablonni o\'chirishda xatolik yuz berdi.');
          }
      }
  };

  // Payment Logic
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      if(e.target.files && e.target.files[0]) {
          const url = URL.createObjectURL(e.target.files[0]);
          setReceiptImage(url);
      }
  };

  const confirmPayment = () => {
      setIsSaving(true);
      setTimeout(() => {
          setIsSaving(false);
          setPaymentStep(3); // Success
          // Update user status mock
          updateUser({ plan: selectedPlan?.id as any, planExpiry: '2025-12-31' });
      }, 2000);
  };

  const tabs = [
    { id: 'profile', label: 'Profil', icon: User, desc: 'Shaxsiy ma\'lumotlar' },
    { id: 'billing', label: 'To\'lovlar', icon: CreditCard, desc: 'Tarif va Aksiya' },
    { id: 'company', label: 'Kompaniya', icon: Building2, desc: 'Rekvizitlar va Bank' },
    { id: 'templates', label: 'Shablonlar', icon: Layout, desc: 'Hujjat fonlari' },
    { id: 'security', label: 'Xavfsizlik', icon: Shield, desc: 'Parol va E-Imzo' },
    { id: 'notifications', label: 'Bildirishnomalar', icon: Bell, desc: 'Xabar sozlamalari' },
  ];

  const docTypesList = [
      { key: 'CONTRACT', label: 'Import Shartnomasi' },
      { key: 'INVOICE', label: 'Tijorat Invoysi (Invoice)' },
      { key: 'PACKING_LIST', label: 'Packing List' },
      { key: 'CMR', label: 'CMR (Xalqaro Yuk Xati)' },
      { key: 'GTD', label: 'BYD (Deklaratsiya)' },
  ];

  return (
    <div className="h-full flex flex-col bg-[#f2f6ff] overflow-y-auto lg:overflow-hidden relative">
      
      {/* Header */}
      <div className="h-16 bg-white/60 backdrop-blur-md border-b border-white/50 flex items-center justify-between px-6 shrink-0 z-20 sticky top-0 lg:static">
         <div>
            <h2 className="text-xl font-bold text-slate-800">Tizim Sozlamalari</h2>
            <p className="text-[10px] text-slate-500 font-medium">Platformani o'zingizga moslang</p>
         </div>
         <div className="flex items-center gap-3">
             {showSuccess && (
                 <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-100 text-emerald-700 rounded-lg text-xs font-bold animate-in fade-in slide-in-from-top-2">
                     <CheckCircle size={14}/> Saqlandi!
                 </div>
             )}
             <button 
                onClick={handleSave}
                disabled={isSaving}
                className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition shadow-lg shadow-indigo-200 disabled:opacity-70"
             >
                 {isSaving ? <RefreshCw size={18} className="animate-spin"/> : <Save size={18}/>}
                 {isSaving ? '...' : 'Saqlash'}
             </button>
         </div>
      </div>

      {isAnalyzing && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center">
              <div className="bg-white p-6 rounded-2xl shadow-2xl flex flex-col items-center">
                  <ScanLine size={48} className="text-indigo-600 animate-pulse mb-4"/>
                  <h3 className="text-lg font-bold text-slate-800">AI Shablonni Tahlil Qilmoqda...</h3>
                  <p className="text-sm text-slate-500 mt-2">Iltimos kuting, koordinatalar aniqlanmoqda</p>
              </div>
          </div>
      )}

      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden p-4 lg:p-6 gap-6">
          
          {/* Sidebar Tabs */}
          <div className="w-full lg:w-64 flex flex-row lg:flex-col gap-2 shrink-0 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0">
              {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={clsx(
                        "flex items-center gap-3 p-3 rounded-xl text-left transition-all group relative overflow-hidden shrink-0 lg:shrink-1 min-w-[150px] lg:min-w-0",
                        activeTab === tab.id 
                            ? "bg-white text-indigo-600 shadow-lg shadow-indigo-100 ring-1 ring-indigo-50" 
                            : "bg-transparent text-slate-500 hover:bg-white/50 hover:text-slate-700"
                    )}
                  >
                      <div className={clsx("p-2 rounded-lg transition-colors", activeTab === tab.id ? "bg-indigo-50" : "bg-white group-hover:bg-slate-50")}>
                          <tab.icon size={18} />
                      </div>
                      <div>
                          <p className="text-sm font-bold leading-none mb-1">{tab.label}</p>
                          <p className="text-[10px] opacity-70 font-medium hidden lg:block">{tab.desc}</p>
                      </div>
                      {activeTab === tab.id && <div className="absolute left-0 bottom-0 lg:bottom-auto lg:top-1/2 lg:-translate-y-1/2 w-full lg:w-1 h-1 lg:h-8 bg-indigo-500 rounded-t-full lg:rounded-r-full lg:rounded-tl-none"></div>}
                  </button>
              ))}
              
              <div className="mt-auto p-4 bg-red-50 rounded-2xl border border-red-100 hidden lg:block">
                  <h4 className="text-xs font-bold text-red-800 mb-2">Chiqish</h4>
                  <button onClick={logout} className="flex items-center gap-2 text-xs font-bold text-red-600 hover:text-red-700 w-full p-2 bg-white rounded-lg shadow-sm hover:shadow transition">
                      <LogOut size={14}/> Hisobdan Chiqish
                  </button>
              </div>
          </div>

          {/* Main Content Area */}
          <div className="flex-1 overflow-y-auto custom-scrollbar">
              <div className="max-w-4xl mx-auto space-y-6 pb-20">
                  
                  {/* PROFILE TAB */}
                  {activeTab === 'profile' && (
                      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                          <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 flex flex-col md:flex-row items-center gap-6 text-center md:text-left">
                              <div className="relative group cursor-pointer">
                                  <div className="w-24 h-24 rounded-full bg-slate-900 flex items-center justify-center text-white text-2xl font-bold border-4 border-white shadow-lg overflow-hidden">
                                     {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
                                  </div>
                                  <div className="absolute bottom-0 right-0 w-8 h-8 bg-indigo-600 rounded-full border-4 border-white flex items-center justify-center text-white">
                                      <RefreshCw size={12}/>
                                  </div>
                              </div>
                              <div className="flex-1 w-full">
                                  <div className="flex flex-col md:flex-row justify-between items-center md:items-start gap-4">
                                      <div>
                                          <h3 className="text-2xl font-bold text-slate-800">{formData.firstName} {formData.lastName}</h3>
                                          <p className="text-slate-500 font-medium flex items-center justify-center md:justify-start gap-2">
                                              <Smartphone size={14} className="text-indigo-500"/> {formData.phone}
                                          </p>
                                      </div>
                                      <span className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-md shadow-emerald-200">
                                          {user?.plan === 'free' ? 'Promo Aksiya' : 'Pro A\'zo'}
                                      </span>
                                  </div>
                              </div>
                          </div>

                          <div className="bg-white p-6 md:p-8 rounded-[2rem] shadow-sm border border-slate-100">
                              <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                                  <User size={20} className="text-indigo-500"/> Tahrirlash
                              </h3>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                  <div>
                                      <label className="text-xs font-bold text-slate-400 uppercase mb-2 block">Ism</label>
                                      <input 
                                        value={formData.firstName}
                                        onChange={e => setFormData({...formData, firstName: e.target.value})}
                                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-700 outline-none focus:border-indigo-500"
                                      />
                                  </div>
                                  <div>
                                      <label className="text-xs font-bold text-slate-400 uppercase mb-2 block">Familiya</label>
                                      <input 
                                        value={formData.lastName}
                                        onChange={e => setFormData({...formData, lastName: e.target.value})}
                                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-700 outline-none focus:border-indigo-500"
                                      />
                                  </div>
                                  <div>
                                      <label className="text-xs font-bold text-slate-400 uppercase mb-2 block">Telefon (Login)</label>
                                      <input 
                                        value={formData.phone}
                                        disabled
                                        className="w-full p-3 bg-slate-100 border border-slate-200 rounded-xl font-medium text-slate-500 cursor-not-allowed"
                                      />
                                  </div>
                              </div>
                          </div>

                          {/* Feature 19: Dark Mode Toggle */}
                          <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 flex items-center justify-between">
                             <div className="flex items-center gap-4">
                                 <div className="p-3 bg-slate-100 rounded-xl text-slate-600">
                                     {darkMode ? <Moon size={20}/> : <Sun size={20}/>}
                                 </div>
                                 <div>
                                     <h4 className="font-bold text-slate-800">Tungi Rejim</h4>
                                     <p className="text-xs text-slate-500">Ilova interfeysini qorong'u rejimga o'tkazish</p>
                                 </div>
                             </div>
                             <button onClick={() => setDarkMode(!darkMode)} className={clsx("w-12 h-6 rounded-full p-1 transition-colors", darkMode ? "bg-indigo-600" : "bg-slate-300")}>
                                 <div className={clsx("w-4 h-4 bg-white rounded-full shadow-sm transition-transform", darkMode ? "translate-x-6" : "")}></div>
                             </button>
                          </div>
                      </div>
                  )}

                  {/* BILLING TAB */}
                  {activeTab === 'billing' && (
                      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                          {/* ... billing content ... */}
                          {/* PROMO BANNER */}
                          <div className="bg-gradient-to-r from-emerald-500 to-teal-600 rounded-[2rem] p-6 md:p-8 text-white relative overflow-hidden shadow-xl shadow-emerald-200">
                              <div className="absolute top-0 right-0 p-10 opacity-10 transform translate-x-10 -translate-y-10">
                                  <Crown size={180} />
                              </div>
                              <div className="relative z-10">
                                  <span className="bg-white/20 text-white px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider mb-4 inline-block">
                                      Maxsus Aksiya
                                  </span>
                                  <h3 className="text-2xl md:text-3xl font-black mb-2">31-Dekabrgacha BEPUL!</h3>
                                  <p className="text-emerald-50 max-w-lg font-medium leading-relaxed">
                                      Hozirda siz "Smart Customs Pro" imkoniyatlaridan to'liq va bepul foydalanmoqdasiz. 
                                      Aksiya tugagach, quyidagi tariflardan birini tanlab davom ettirishingiz mumkin.
                                  </p>
                                  <div className="mt-6 flex items-center gap-2 text-sm font-bold text-white/80">
                                      <Clock size={16}/> 15 kun qoldi
                                  </div>
                              </div>
                          </div>

                          {/* PLANS GRID */}
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                              {PLANS.map((plan) => (
                                  <div 
                                    key={plan.id}
                                    onClick={() => { setSelectedPlan(plan); setShowPaymentModal(true); }}
                                    className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 hover:border-indigo-500 hover:shadow-xl transition-all cursor-pointer group relative overflow-hidden"
                                  >
                                      {plan.discount && (
                                          <div className="absolute top-0 right-0 bg-red-500 text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl">
                                              {plan.discount}
                                          </div>
                                      )}
                                      <h4 className="font-bold text-slate-800 text-lg mb-2">{plan.name}</h4>
                                      <div className="mb-4">
                                          <span className="text-3xl font-black text-slate-900">{plan.monthlyPrice.toLocaleString()}</span>
                                          <span className="text-xs text-slate-400 font-bold"> so'm/oy</span>
                                      </div>
                                      <p className="text-xs text-slate-400 font-medium mb-6">Jami: {plan.totalPrice.toLocaleString()} so'm</p>
                                      
                                      <ul className="space-y-3 mb-6">
                                          {plan.features.map((f, i) => (
                                              <li key={i} className="flex items-center gap-2 text-xs font-bold text-slate-600">
                                                  <CheckCircle size={14} className="text-emerald-500"/> {f}
                                              </li>
                                          ))}
                                      </ul>

                                      <button className="w-full py-3 rounded-xl bg-slate-50 text-indigo-600 font-bold group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                                          Tanlash
                                      </button>
                                  </div>
                              ))}
                          </div>
                      </div>
                  )}

                  {/* COMPANY TAB */}
                  {activeTab === 'company' && (
                      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                          {/* ... company content ... */}
                          <div className="bg-white p-6 md:p-8 rounded-[2rem] shadow-sm border border-slate-100">
                              <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                                  <Building2 size={20} className="text-indigo-500"/> Kompaniya Rekvizitlari
                              </h3>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                  <div className="md:col-span-2">
                                      <label className="text-xs font-bold text-slate-400 uppercase mb-2 block">Kompaniya To'liq Nomi</label>
                                      <input 
                                        value={formData.companyName}
                                        onChange={e => setFormData({...formData, companyName: e.target.value})}
                                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-700 outline-none focus:border-indigo-500"
                                      />
                                  </div>
                                  <div>
                                      <label className="text-xs font-bold text-slate-400 uppercase mb-2 block">STIR (INN)</label>
                                      <input 
                                        value={formData.stir}
                                        onChange={e => setFormData({...formData, stir: e.target.value})}
                                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-700 outline-none focus:border-indigo-500"
                                      />
                                  </div>
                                  <div>
                                      <label className="text-xs font-bold text-slate-400 uppercase mb-2 block">Direktor (F.I.SH)</label>
                                      <input 
                                        value={formData.director}
                                        onChange={e => setFormData({...formData, director: e.target.value})}
                                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-700 outline-none focus:border-indigo-500"
                                      />
                                  </div>
                                  <div className="md:col-span-2">
                                      <label className="text-xs font-bold text-slate-400 uppercase mb-2 block">Yuridik Manzil</label>
                                      <input 
                                        value={formData.address}
                                        onChange={e => setFormData({...formData, address: e.target.value})}
                                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-700 outline-none focus:border-indigo-500"
                                      />
                                  </div>
                              </div>
                          </div>

                          <div className="bg-white p-6 md:p-8 rounded-[2rem] shadow-sm border border-slate-100">
                              <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                                  <Briefcase size={20} className="text-emerald-500"/> Bank Rekvizitlari
                              </h3>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                  <div className="md:col-span-2">
                                      <label className="text-xs font-bold text-slate-400 uppercase mb-2 block">Bank Nomi</label>
                                      <input 
                                        value={formData.bankName}
                                        onChange={e => setFormData({...formData, bankName: e.target.value})}
                                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-700 outline-none focus:border-indigo-500"
                                      />
                                  </div>
                                  <div>
                                      <label className="text-xs font-bold text-slate-400 uppercase mb-2 block">MFO</label>
                                      <input 
                                        value={formData.mfo}
                                        onChange={e => setFormData({...formData, mfo: e.target.value})}
                                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-700 outline-none focus:border-indigo-500"
                                      />
                                  </div>
                                  <div>
                                      <label className="text-xs font-bold text-slate-400 uppercase mb-2 block">H/R (Hisob Raqam)</label>
                                      <input 
                                        value={formData.account}
                                        onChange={e => setFormData({...formData, account: e.target.value})}
                                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-700 outline-none focus:border-indigo-500"
                                      />
                                  </div>
                              </div>
                          </div>
                      </div>
                  )}

                  {/* TEMPLATES TAB (UPDATED) */}
                  {activeTab === 'templates' && (
                      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                          <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100">
                              <div className="flex items-center justify-between mb-4">
                                  <h3 className="text-lg font-bold text-slate-800">Hujjat Shablonlari</h3>
                                  <span className="text-[10px] bg-red-100 text-red-800 px-2 py-1 rounded font-bold flex items-center gap-1">
                                      <FileWarning size={12}/> Faqat JPG/PNG
                                  </span>
                              </div>
                              <p className="text-sm text-slate-500 mb-6">
                                  Agar sizda o'z firmenniy blankingiz bo'lsa, uni <b>Rasm (JPG yoki PNG)</b> formatida yuklang. 
                                  <br/>
                                  <span className="text-indigo-600 font-bold text-xs">AI avtomatik tarzda shabloningiz tuzilishini o'rganadi.</span>
                              </p>
                              
                              <div className="space-y-4">
                                  {docTypesList.map(doc => {
                                      // Check if this document type has a template
                                      const hasTemplate = Array.isArray(userTemplates) ? userTemplates.some(t => t.template_type === doc.key) : false;
                                      
                                      return (
                                      <div key={doc.key} className="flex items-center justify-between p-4 border border-slate-100 rounded-xl bg-slate-50">
                                          <div className="flex items-center gap-3">
                                              <div className="p-2 bg-white rounded-lg border border-slate-200 text-slate-400">
                                                  <FileText size={20}/>
                                              </div>
                                              <div>
                                                  <p className="font-bold text-slate-700 text-sm">{doc.label}</p>
                                                  <p className="text-[10px] text-slate-400 flex items-center gap-1">
                                                      {hasTemplate ? (
                                                          <span className="text-emerald-600 font-bold flex items-center gap-1"><Check size={10}/> Yuklangan (Rasm)</span>
                                                      ) : (
                                                          'Standart Shablon'
                                                      )}
                                                  </p>
                                              </div>
                                          </div>
                                          
                                          <div className="flex items-center gap-2">
                                              {hasTemplate && (
                                                  <button 
                                                      onClick={(e) => deleteTemplate(doc.key, e)}
                                                      className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                                                      title="O'chirish"
                                                  >
                                                      <Trash2 size={14}/>
                                                  </button>
                                              )}
                                              <button 
                                                onClick={() => triggerTemplateUpload(doc.key)}
                                                className={clsx(
                                                    "px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-2 transition-colors",
                                                    hasTemplate ? "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100" : "bg-indigo-600 text-white hover:bg-indigo-700"
                                                )}
                                              >
                                                  <Upload size={14}/>
                                                  {hasTemplate ? 'Yangilash' : 'Yuklash'}
                                              </button>
                                          </div>
                                      </div>
                                      )})}
                              </div>
                              {/* IMPORTANT: Strict restriction here + handleTemplateFileChange validation */}
                              <input 
                                  type="file" 
                                  ref={templateInputRef} 
                                  className="hidden" 
                                  accept="image/png, image/jpeg"
                                  onChange={handleTemplateFileChange}
                              />
                          </div>
                      </div>
                  )}

                   {/* SECURITY TAB */}
                   {activeTab === 'security' && (
                      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                          {/* ... security content ... */}
                          <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100">
                              <h3 className="text-lg font-bold text-slate-800 mb-6">Parol va Xavfsizlik</h3>
                              <div className="space-y-4 max-w-md">
                                  <div>
                                      <label className="text-xs font-bold text-slate-400 uppercase mb-2 block">Joriy Parol</label>
                                      <input type="password" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-700 outline-none focus:border-indigo-500"/>
                                  </div>
                                  <div>
                                      <label className="text-xs font-bold text-slate-400 uppercase mb-2 block">Yangi Parol</label>
                                      <input type="password" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-700 outline-none focus:border-indigo-500"/>
                                  </div>
                                  <button className="bg-slate-900 text-white px-6 py-3 rounded-xl font-bold text-sm">Parolni Yangilash</button>
                              </div>
                          </div>
                          
                          <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100">
                              <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                                  <Fingerprint size={20} className="text-purple-600"/> E-IMZO Integratsiyasi
                              </h3>
                              <div className="flex items-center justify-between p-4 bg-purple-50 rounded-xl border border-purple-100">
                                  <div>
                                      <p className="font-bold text-purple-900 text-sm">Kalit holati</p>
                                      <p className="text-xs text-purple-700 mt-1">Sizning E-IMZO kalitingiz faol.</p>
                                  </div>
                                  <span className="bg-purple-200 text-purple-800 px-3 py-1 rounded-full text-xs font-bold">Faol</span>
                              </div>
                          </div>
                      </div>
                  )}

                  {/* NOTIFICATIONS TAB */}
                  {activeTab === 'notifications' && (
                      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                          {/* ... notifications content ... */}
                          <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100">
                              <h3 className="text-lg font-bold text-slate-800 mb-6">Xabarnomalar</h3>
                              <div className="space-y-4">
                                  <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
                                      <div className="flex items-center gap-3">
                                          <Mail size={20} className="text-slate-400"/>
                                          <div>
                                              <p className="font-bold text-slate-700 text-sm">Email Xabarlar</p>
                                              <p className="text-[10px] text-slate-400">Yangi hujjatlar va yangiliklar</p>
                                          </div>
                                      </div>
                                      <div className="w-10 h-6 bg-indigo-600 rounded-full p-1 cursor-pointer"><div className="w-4 h-4 bg-white rounded-full translate-x-4 transition-transform"></div></div>
                                  </div>
                                  <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
                                      <div className="flex items-center gap-3">
                                          <Smartphone size={20} className="text-slate-400"/>
                                          <div>
                                              <p className="font-bold text-slate-700 text-sm">SMS Xabarlar</p>
                                              <p className="text-[10px] text-slate-400">Xavfsizlik kodlari va muhim ogohlantirishlar</p>
                                          </div>
                                      </div>
                                      <div className="w-10 h-6 bg-indigo-600 rounded-full p-1 cursor-pointer"><div className="w-4 h-4 bg-white rounded-full translate-x-4 transition-transform"></div></div>
                                  </div>
                              </div>
                          </div>
                      </div>
                  )}

              </div>
          </div>
      </div>
      
      {/* Payment Modal */}
      {showPaymentModal && selectedPlan && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
              <div className="bg-white w-full max-w-lg rounded-[2rem] overflow-hidden shadow-2xl animate-in fade-in zoom-in-95">
                  <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                      <h3 className="text-xl font-bold text-slate-800">To'lov qilish</h3>
                      <button onClick={() => setShowPaymentModal(false)} className="p-2 hover:bg-slate-100 rounded-full"><X size={20}/></button>
                  </div>
                  
                  <div className="p-6">
                      {paymentStep === 1 && (
                          <div className="space-y-6">
                              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                                  <p className="text-xs font-bold text-slate-400 uppercase mb-1">Tanlangan Tarif</p>
                                  <div className="flex justify-between items-center">
                                      <span className="font-bold text-lg text-slate-800">{selectedPlan.name}</span>
                                      <span className="font-black text-xl text-indigo-600">{selectedPlan.totalPrice.toLocaleString()} so'm</span>
                                  </div>
                              </div>
                              
                              <div className="grid grid-cols-2 gap-4">
                                  <button onClick={() => setPaymentStep(2)} className="flex flex-col items-center justify-center p-4 border border-slate-200 rounded-xl hover:border-indigo-500 hover:bg-indigo-50 transition gap-2">
                                      <CreditCard size={32} className="text-indigo-600"/>
                                      <span className="font-bold text-sm text-slate-700">Karta Orqali (Payme)</span>
                                  </button>
                                  <button onClick={() => setPaymentStep(2)} className="flex flex-col items-center justify-center p-4 border border-slate-200 rounded-xl hover:border-indigo-500 hover:bg-indigo-50 transition gap-2">
                                      <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white font-black text-xs">C</div>
                                      <span className="font-bold text-sm text-slate-700">Click Evolution</span>
                                  </button>
                              </div>
                          </div>
                      )}

                      {paymentStep === 2 && (
                          <div className="text-center space-y-6">
                              <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto text-indigo-600">
                                  <Upload size={32}/>
                              </div>
                              <div>
                                  <h4 className="font-bold text-lg text-slate-800">Chekni Yuklash</h4>
                                  <p className="text-sm text-slate-500 mt-2">To'lovni amalga oshirgach, chek rasmini yuklang.</p>
                              </div>

                              <div 
                                onClick={() => fileInputRef.current?.click()}
                                className="border-2 border-dashed border-slate-300 rounded-xl p-8 cursor-pointer hover:border-indigo-400 hover:bg-indigo-50 transition"
                              >
                                  {receiptImage ? (
                                      <img src={receiptImage} alt="Receipt" className="max-h-40 mx-auto rounded-lg shadow-sm"/>
                                  ) : (
                                      <div className="text-slate-400">
                                          <ImageIcon size={48} className="mx-auto mb-2"/>
                                          <p className="text-xs font-bold">Rasm tanlash uchun bosing</p>
                                      </div>
                                  )}
                                  <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" accept="image/*"/>
                              </div>
                              
                              <button 
                                onClick={confirmPayment}
                                disabled={!receiptImage || isSaving}
                                className="w-full bg-indigo-600 text-white py-3 rounded-xl font-bold disabled:opacity-50"
                              >
                                  {isSaving ? 'Tekshirilmoqda...' : 'Tasdiqlash'}
                              </button>
                          </div>
                      )}

                      {paymentStep === 3 && (
                          <div className="text-center py-8">
                              <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-600 mb-4 animate-bounce">
                                  <Check size={40}/>
                              </div>
                              <h4 className="font-black text-2xl text-slate-800 mb-2">Muvaffaqiyatli!</h4>
                              <p className="text-slate-500 mb-6">Sizning to'lovingiz qabul qilindi. Tarif rejangiz yangilandi.</p>
                              <button onClick={() => setShowPaymentModal(false)} className="bg-slate-900 text-white px-8 py-3 rounded-xl font-bold">Yopish</button>
                          </div>
                      )}
                  </div>
              </div>
          </div>
      )}

    </div>
  );
};

export default Settings;
