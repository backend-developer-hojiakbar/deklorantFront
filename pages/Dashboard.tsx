
import React, { useState, useEffect } from 'react';
import { 
  ComposedChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area 
} from 'recharts';
import { 
  AlertTriangle, Activity, Zap, Clock, ArrowRight, ShieldCheck, Truck, 
  FileText, TrendingUp, TrendingDown, RefreshCcw, BarChart2, Radio, Search, Minus
} from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { fetchCurrencies, CurrencyRate } from '../services/currencyService';
import { getDashboardData } from '../services/apiService';

// --- COMPONENTS ---

const KpiCard = ({ title, value, subValue, icon: Icon, color, trend }: any) => (
  <div className="glass-card p-5 rounded-[1.8rem] relative overflow-hidden group hover:-translate-y-1 transition-transform duration-300 min-w-full md:min-w-[240px]">
    <div className={`absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity`}>
       <Icon size={80} className={color} />
    </div>
    <div className="relative z-10 flex flex-col h-full justify-between">
       <div className="flex justify-between items-start">
          <div className={`p-3 rounded-2xl bg-white/50 backdrop-blur-md border border-white/60 shadow-sm ${color.replace('text-', 'text-opacity-80 text-')}`}>
             <Icon size={24} className={color} />
          </div>
          {trend && (
             <span className={`text-[10px] font-bold px-2 py-1 rounded-lg flex items-center gap-1 ${trend > 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-red-50 text-red-600'}`}>
                {trend > 0 ? '↗' : '↘'} {Math.abs(trend)}%
             </span>
          )}
       </div>
       <div className="mt-4">
          <p className="text-slate-500 text-[11px] font-bold uppercase tracking-wider mb-1">{title}</p>
          <h3 className="text-2xl lg:text-3xl font-bold text-slate-800 tracking-tight">{value}</h3>
          <p className="text-xs text-slate-400 font-medium mt-1">{subValue}</p>
       </div>
    </div>
  </div>
);

const QuickAction = ({ icon: Icon, label, path, colorClass }: any) => (
  <NavLink to={path} className={`flex items-center gap-3 p-4 rounded-2xl bg-white border border-slate-100 shadow-sm hover:shadow-md transition-all group shrink-0 ${colorClass}`}>
     <div className="p-2.5 bg-white rounded-xl shadow-inner">
        <Icon size={20} className="text-slate-700 group-hover:scale-110 transition-transform"/>
     </div>
     <span className="font-bold text-sm text-slate-700 whitespace-nowrap">{label}</span>
     <ArrowRight size={16} className="ml-auto text-slate-300 group-hover:text-slate-600 group-hover:translate-x-1 transition-all"/>
  </NavLink>
);

// Feature 13: GPS Truck Tracking Widget
const InteractiveMap = () => (
    <div className="bg-blue-50/50 rounded-[2rem] border border-blue-100 relative overflow-hidden h-full min-h-[250px] group">
       <div className="absolute inset-0 opacity-30 mix-blend-multiply">
             <svg viewBox="0 0 100 60" className="w-full h-full fill-blue-200" preserveAspectRatio="none">
                <path d="M10,20 Q30,10 50,20 T90,20 V50 H10 Z" />
             </svg>
       </div>
       
       {/* Trade Lanes */}
       <svg className="absolute inset-0 w-full h-full pointer-events-none">
          <path d="M 90 20 Q 70 30 50 35" stroke="#3b82f6" strokeWidth="2" fill="none" strokeDasharray="4 2" className="animate-[dash_2s_linear_infinite] opacity-50" />
          <path d="M 20 20 Q 35 30 50 35" stroke="#10b981" strokeWidth="2" fill="none" strokeDasharray="4 2" className="animate-[dash_3s_linear_infinite] opacity-50" />
          
          {/* Hubs */}
          <circle cx="50" cy="35" r="3" fill="#3b82f6" className="animate-pulse">
             <title>Toshkent (Ark-Buloq)</title>
          </circle>
          <circle cx="90" cy="20" r="2" fill="#64748b" /> 
          <circle cx="20" cy="20" r="2" fill="#64748b" />
       </svg>

       <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end">
          <div className="glass-panel px-3 py-2 rounded-xl border border-white/60 shadow-lg backdrop-blur-md">
             <p className="text-[10px] font-bold text-slate-500 uppercase mb-1">Toshkent (Hub)</p>
             <p className="text-xs font-bold text-blue-600 flex items-center gap-1">
                <Truck size={12}/> 8 Yuk kelmoqda
             </p>
          </div>
          <div className="glass-panel px-3 py-2 rounded-xl border border-white/60 shadow-lg backdrop-blur-md">
              <p className="text-[10px] font-bold text-slate-500 uppercase mb-1">Status</p>
              <div className="flex gap-1">
                 <span className="w-2 h-2 rounded-full bg-emerald-500" title="Yashil yo'lak"></span>
                 <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                 <span className="w-2 h-2 rounded-full bg-amber-500" title="Sariq yo'lak"></span>
              </div>
          </div>
       </div>
       
       {/* Live Truck Marker Simulation */}
       <div className="absolute top-1/2 left-1/2 bg-white p-1 rounded-full shadow-lg transform -translate-x-1/2 -translate-y-1/2 animate-bounce">
           <Truck size={16} className="text-indigo-600"/>
       </div>
    </div>
);

// Feature 2: Customs Post Load Widget
const CustomsPostLoad = () => {
    return (
        <div className="bg-white p-4 rounded-[1.5rem] border border-slate-100 shadow-sm">
            <h4 className="font-bold text-slate-800 text-sm mb-3 flex items-center gap-2">
                <Activity size={16} className="text-indigo-500"/> Post Yuklamasi (Jonli)
            </h4>
            <div className="space-y-3">
                {[
                    { name: 'Ark-Buloq', load: 85, status: 'Busy' },
                    { name: 'Chukursay', load: 45, status: 'Normal' },
                    { name: 'Yallama (Chegara)', load: 92, status: 'Critical' }
                ].map((post, i) => (
                    <div key={i} className="flex items-center gap-3">
                        <div className="w-2 h-2 rounded-full bg-slate-300 shrink-0"></div>
                        <span className="text-xs font-medium text-slate-600 w-24 truncate">{post.name}</span>
                        <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div 
                                className={`h-full rounded-full ${post.load > 80 ? 'bg-red-500' : post.load > 60 ? 'bg-amber-500' : 'bg-emerald-500'}`} 
                                style={{width: `${post.load}%`}}
                            ></div>
                        </div>
                        <span className="text-[10px] font-bold text-slate-400 w-8 text-right">{post.load}%</span>
                    </div>
                ))}
            </div>
        </div>
    );
};

const Dashboard = () => {
  const navigate = useNavigate();
  const [quickHs, setQuickHs] = useState('');
  const [currencyRates, setCurrencyRates] = useState<CurrencyRate[]>([]);
  const [loadingCurrencies, setLoadingCurrencies] = useState(true);
  
  // State for dashboard data
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [kpis, setKpis] = useState<any>({
    total_declarations: 0,
    total_products: 0,
    pending_declarations: 0,
    completed_declarations: 0,
  });
  const [financialData, setFinancialData] = useState([
    { name: 'Yan', value: 0, duty: 0, speed: 24 },
    { name: 'Fev', value: 0, duty: 0, speed: 20 },
    { name: 'Mar', value: 0, duty: 0, speed: 18 },
    { name: 'Apr', value: 0, duty: 0, speed: 12 },
    { name: 'May', value: 0, duty: 0, speed: 14 },
    { name: 'Iyun', value: 0, duty: 0, speed: 8 },
  ]);
  const [urgentTasks, setUrgentTasks] = useState([
    { id: 'Loading...', type: 'Loading', msg: 'Ma\'lumotlar yuklanmoqda', action: '...', date: '...' },
  ]);
  const [loadingDashboard, setLoadingDashboard] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      setLoadingCurrencies(true);
      setLoadingDashboard(true);
      
      try {
        // Load both data sources in parallel
        const [rates, dashboardData] = await Promise.all([
          fetchCurrencies(),
          getDashboardData()
        ]);
        
        // Update currency rates
        setCurrencyRates(rates);
        
        // Update dashboard data
        // Update KPIs
        if (dashboardData.kpis) {
          setKpis(dashboardData.kpis);
        }
        
        // Update financial data for chart
        if (dashboardData.monthly_data) {
          setFinancialData(dashboardData.monthly_data);
        }
        
        // Update urgent tasks
        if (dashboardData.urgent_tasks) {
          setUrgentTasks(dashboardData.urgent_tasks);
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
        // Set default values if API fails
        setUrgentTasks([
          { id: 'Error', type: 'Error', msg: 'Ma\'lumotlarni yuklashda xatolik', action: 'Qayta urinish', date: 'Hozir' },
        ]);
      } finally {
        setLoadingDashboard(false);
        setLoadingCurrencies(false);
      }
    };
    
    loadData();
  }, []);

  const handleQuickHsSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if(quickHs.trim()) {
      navigate(`/smart-classification?q=${encodeURIComponent(quickHs)}`);
    }
  };

  return (
    <div className="p-4 md:p-6 space-y-6 h-full flex flex-col overflow-y-auto custom-scrollbar">
      
      {/* 1. HERO: HEADER & QUICK ACTIONS */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 shrink-0">
         <div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-800 tracking-tight">Boshqaruv Markazi</h1>
            <p className="text-slate-500 font-medium text-sm md:text-base">Xush kelibsiz, Jamshid. Tizim barqaror ishlamoqda.</p>
         </div>
         <div className="flex gap-3 w-full md:w-auto overflow-x-auto pb-2 md:pb-0 no-scrollbar">
            <QuickAction icon={FileText} label="Yangi Deklaratsiya" path="/new-declaration" colorClass="hover:border-blue-300 hover:bg-blue-50" />
            <QuickAction icon={Zap} label="Smart Kodlash" path="/smart-classification" colorClass="hover:border-purple-300 hover:bg-purple-50" />
            <QuickAction icon={Clock} label="Kalkulyator" path="/customs-calculator" colorClass="hover:border-emerald-300 hover:bg-emerald-50" />
         </div>
      </div>

      {/* NEW: QUICK HS SEARCH BAR (Making navigation easier) */}
      <div className="bg-indigo-600 rounded-2xl p-6 text-white relative overflow-hidden shadow-lg shadow-indigo-500/20 shrink-0">
          <div className="absolute top-0 right-0 p-4 opacity-10">
              <Zap size={120} />
          </div>
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
              <div>
                  <h3 className="text-xl font-bold mb-1">Tezkor TIF TN Kod Qidiruv</h3>
                  <p className="text-indigo-200 text-sm">Mahsulot nomini yozing va AI sizga to'g'ri kodni topib beradi.</p>
              </div>
              <form onSubmit={handleQuickHsSearch} className="w-full md:w-auto flex-1 max-w-md relative">
                  <input 
                    type="text" 
                    placeholder="Masalan: Noutbuk, Paxta mato..." 
                    className="w-full py-3 pl-10 pr-4 rounded-xl text-slate-800 font-medium outline-none shadow-lg focus:ring-2 ring-white/50"
                    value={quickHs}
                    onChange={(e) => setQuickHs(e.target.value)}
                  />
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18}/>
                  <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 bg-indigo-800 text-white p-1.5 rounded-lg hover:bg-indigo-900 transition">
                      <ArrowRight size={16}/>
                  </button>
              </form>
          </div>
      </div>

      {/* 2. CURRENCY TICKER (REAL-TIME CBU) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 shrink-0">
          {loadingCurrencies ? (
             // Skeleton Loaders
             [1, 2, 3, 4].map(i => (
                <div key={i} className="bg-white rounded-2xl p-3 border border-slate-100 h-[62px] animate-pulse">
                   <div className="h-3 w-10 bg-slate-200 rounded mb-2"></div>
                   <div className="h-5 w-20 bg-slate-200 rounded"></div>
                </div>
             ))
          ) : (
             currencyRates.map((curr) => (
                <div key={curr.code} className="bg-white rounded-2xl p-3 border border-slate-100 shadow-sm flex items-center justify-between group hover:border-indigo-100 transition-colors" title={`Markaziy Bank kursi: ${curr.date}`}>
                    <div>
                        <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                            <img src={`https://flagcdn.com/w20/${curr.code === 'USD' ? 'us' : curr.code === 'EUR' ? 'eu' : curr.code === 'CNY' ? 'cn' : 'ru'}.png`} alt={curr.code} className="w-3 rounded-[1px] object-cover"/>
                            {curr.code}
                        </span>
                        <p className="text-sm font-black text-slate-800 font-mono mt-0.5">{curr.rate.toLocaleString()}</p>
                    </div>
                    <div className={`text-[10px] font-bold px-1.5 py-0.5 rounded flex items-center gap-0.5 ${curr.trend === 'up' ? 'bg-emerald-50 text-emerald-600' : curr.trend === 'down' ? 'bg-red-50 text-red-600' : 'bg-slate-50 text-slate-500'}`}>
                        {curr.trend === 'up' ? <TrendingUp size={10}/> : curr.trend === 'down' ? <TrendingDown size={10}/> : <Minus size={10}/>}
                        {curr.diff > 0 ? '+' : ''}{curr.diff}
                    </div>
                </div>
             ))
          )}
      </div>

      {/* 3. KPI CARDS (Feature 8: Risk Profile) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 shrink-0">
         <KpiCard 
            title="Jami Deklaratsiyalar" 
            value={kpis.total_declarations} 
            subValue={`Kutilayotgan: ${kpis.pending_declarations}`} 
            icon={Activity} 
            color="text-blue-600" 
            trend={5} 
         />
         <KpiCard 
            title="Mahsulotlar" 
            value={kpis.total_products} 
            subValue="Jami mahsulotlar soni" 
            icon={ShieldCheck} 
            color="text-indigo-600" 
            trend={10} 
         />
         <KpiCard 
            title="Tasdiqlangan" 
            value={kpis.completed_declarations} 
            subValue="Muvaffaqiyatli yakunlangan" 
            icon={Clock} 
            color="text-emerald-500" 
            trend={15} 
         />
         <KpiCard 
            title="Kutilayotgan" 
            value={kpis.pending_declarations} 
            subValue="Kutilayotgan ishlar" 
            icon={AlertTriangle} 
            color="text-amber-500" 
            trend={-5} // Negative trend for pending items
         />
      </div>

      {/* 4. MIDDLE ROW: ANALYTICS & POST LOAD */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 w-full min-h-[350px]">
         
         {/* Main Chart */}
         <div className="lg:col-span-2 glass-card p-6 rounded-[2rem] flex flex-col h-full min-h-[300px]">
            <div className="flex justify-between items-center mb-6">
               <div>
                  <h3 className="text-lg md:text-xl font-bold text-slate-800">Moliyaviy Samaradorlik</h3>
                  <p className="text-xs text-slate-400 font-medium">Import hajmi vs To'langan Boj</p>
               </div>
               <div className="flex gap-2">
                  <button className="p-2 hover:bg-slate-50 rounded-lg text-slate-400"><RefreshCcw size={14}/></button>
                  <button className="p-2 hover:bg-slate-50 rounded-lg text-slate-400"><BarChart2 size={14}/></button>
               </div>
            </div>

            <div className="flex-1 w-full h-[300px] min-h-[250px]" style={{ height: '300px' }}>
               <ResponsiveContainer width="100%" height={300}>
                  <ComposedChart data={financialData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                     <defs>
                        <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                           <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                           <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                        </linearGradient>
                     </defs>
                     <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                     <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 500}} dy={10} />
                     <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 500}} />
                     <Tooltip 
                        contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)', backgroundColor: '#fff' }}
                        cursor={{ fill: '#f1f5f9' }}
                     />
                     <Area type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" />
                     <Line type="monotone" dataKey="duty" stroke="#f59e0b" strokeWidth={3} dot={{r: 4, fill: '#f59e0b', strokeWidth: 2, stroke: '#fff'}} />
                  </ComposedChart>
               </ResponsiveContainer>
            </div>
         </div>

         {/* Side Widgets */}
         <div className="flex flex-col gap-6">
             {/* Feature 2 */}
             <CustomsPostLoad />
             
             {/* Feature 12: Laboratory Status */}
             <div className="bg-white p-4 rounded-[1.5rem] border border-slate-100 shadow-sm flex-1">
                 <h4 className="font-bold text-slate-800 text-sm mb-3 flex items-center gap-2">
                     <FileText size={16} className="text-emerald-500"/> UzTest Lab (Integratsiya)
                 </h4>
                 <div className="space-y-3">
                     <div className="flex items-center gap-3 p-2 bg-slate-50 rounded-xl border border-slate-100">
                         <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center font-bold text-xs shadow-sm">#1</div>
                         <div>
                             <p className="text-xs font-bold text-slate-700">Bolalar Velosipedi</p>
                             <p className="text-[10px] text-emerald-600 flex items-center gap-1"><Radio size={10}/> Sinov jarayonida</p>
                         </div>
                     </div>
                 </div>
             </div>
         </div>
      </div>

      {/* 5. BOTTOM ROW: TASKS & MAP */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full shrink-0">
          
          {/* Urgent Tasks */}
          <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-slate-100">
              <h3 className="font-bold text-slate-800 text-lg mb-4 flex items-center gap-2">
                  <AlertTriangle className="text-amber-500" size={20}/> Muhim Vazifalar
              </h3>
                  <div className="space-y-4">
                  {urgentTasks.map((task) => (
                      <div key={task.id} className="flex items-center justify-between p-3 hover:bg-slate-50 rounded-xl transition-colors group cursor-pointer border border-transparent hover:border-slate-100">
                          <div className="flex items-center gap-4">
                              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white shadow-sm ${task.type === 'Rejected' || task.type === 'Error' ? 'bg-red-500' : task.type === 'Payment' ? 'bg-emerald-500' : task.type === 'Draft' ? 'bg-amber-500' : 'bg-blue-500'}`}>
                                  {task.type === 'Rejected' || task.type === 'Error' ? '!' : task.type === 'Payment' ? '$' : task.type === 'Draft' ? 'D' : '#'}
                              </div>
                              <div>
                                  <p className="font-bold text-slate-800 text-sm">{task.msg}</p>
                                  <p className="text-xs text-slate-400">{task.id} • {task.date}</p>
                              </div>
                          </div>
                          <button className="px-4 py-2 bg-white border border-slate-200 text-slate-600 text-xs font-bold rounded-lg group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-600 transition-all">
                              {task.action}
                          </button>
                      </div>
                  ))}
              </div>
          </div>

          {/* Feature 13: GPS Map */}
          <InteractiveMap />
      </div>
    </div>
  );
};

export default Dashboard;
