import React, { useState } from 'react';
import { 
  HelpCircle, Ship, Truck, Package, Anchor, ArrowRight, Info, Check, 
  X, AlertTriangle, Shield, DollarSign, Zap, Plane, Train, Box
} from 'lucide-react';
import { getIncotermsAdvice } from '../services/geminiService';
import { IncotermRecommendation } from '../types';
import clsx from 'clsx';

type IncotermGroup = 'ANY' | 'SEA';
type ViewMode = 'VISUAL' | 'AI' | 'COMPARE';

interface IncotermDef {
  code: string;
  name: string;
  group: IncotermGroup;
  sellerRisk: number; // 0-10 scale (0 = Minimum risk for seller)
  sellerCost: number; // 0-10 scale
  desc: string;
}

const INCOTERMS_DATA: IncotermDef[] = [
  // Any Mode
  { code: 'EXW', name: 'Ex Works', group: 'ANY', sellerRisk: 1, sellerCost: 1, desc: 'Xaridor yukni sotuvchi omboridan o\'zi olib ketadi.' },
  { code: 'FCA', name: 'Free Carrier', group: 'ANY', sellerRisk: 2, sellerCost: 2, desc: 'Sotuvchi yukni tashuvchiga topshirguncha javobgar.' },
  { code: 'CPT', name: 'Carriage Paid To', group: 'ANY', sellerRisk: 2, sellerCost: 4, desc: 'Sotuvchi yo\'lkirani to\'laydi, lekin xavf yuk topshirilganda o\'tadi.' },
  { code: 'CIP', name: 'Carriage & Insurance Paid', group: 'ANY', sellerRisk: 2, sellerCost: 5, desc: 'CPT kabi, lekin sotuvchi sug\'urtani ham qoplaydi.' },
  { code: 'DAP', name: 'Delivered at Place', group: 'ANY', sellerRisk: 8, sellerCost: 8, desc: 'Sotuvchi yukni manzilgacha yetkazadi, tushirish xaridor zimmasida.' },
  { code: 'DPU', name: 'Delivered at Place Unloaded', group: 'ANY', sellerRisk: 9, sellerCost: 9, desc: 'Sotuvchi yukni manzilgacha yetkazadi va tushirib beradi.' },
  { code: 'DDP', name: 'Delivered Duty Paid', group: 'ANY', sellerRisk: 10, sellerCost: 10, desc: 'Sotuvchi barcha xarajatlarni (bojxona ham) qoplaydi.' },
  // Sea Only
  { code: 'FAS', name: 'Free Alongside Ship', group: 'SEA', sellerRisk: 3, sellerCost: 3, desc: 'Yuk kema yoniga keltirilganda javobgarlik o\'tadi.' },
  { code: 'FOB', name: 'Free On Board', group: 'SEA', sellerRisk: 4, sellerCost: 4, desc: 'Yuk kema bortiga ortilganda javobgarlik o\'tadi.' },
  { code: 'CFR', name: 'Cost and Freight', group: 'SEA', sellerRisk: 4, sellerCost: 6, desc: 'FOB kabi, lekin sotuvchi dengiz yo\'lkirasini to\'laydi.' },
  { code: 'CIF', name: 'Cost, Insurance & Freight', group: 'SEA', sellerRisk: 4, sellerCost: 7, desc: 'CFR kabi, plus sotuvchi dengiz sug\'urtasini to\'laydi.' },
];

const LOGISTICS_STEPS = [
  { id: 1, label: 'Ombor (Sotuvchi)', icon: Box },
  { id: 2, label: 'Ortish', icon: Truck },
  { id: 3, label: 'Eksport Bojxona', icon: Shield },
  { id: 4, label: 'Portga yetkazish', icon: Anchor },
  { id: 5, label: 'Asosiy Tashuv', icon: Ship },
  { id: 6, label: 'Import Bojxona', icon: Shield },
  { id: 7, label: 'Manzilga yetkazish', icon: Truck },
  { id: 8, label: 'Ombor (Xaridor)', icon: Box },
];

const IncotermsGuide = () => {
  const [activeTab, setActiveTab] = useState<ViewMode>('VISUAL');
  const [selectedTerm, setSelectedTerm] = useState<string>('CIP');
  const [compareTermA, setCompareTermA] = useState<string>('FOB');
  const [compareTermB, setCompareTermB] = useState<string>('CIF');

  // AI State
  const [scenario, setScenario] = useState('');
  const [loading, setLoading] = useState(false);
  const [advice, setAdvice] = useState<IncotermRecommendation | null>(null);

  // --- HELPERS ---
  const getRiskTransferStep = (code: string) => {
     // Simply mapping visual step to term code for demo
     const mapping: Record<string, number> = { 
         'EXW': 1, 'FCA': 3, 'FAS': 4, 'FOB': 5, 'CFR': 5, 'CIF': 5, 
         'CPT': 3, 'CIP': 3, 'DAP': 7, 'DPU': 8, 'DDP': 8 
     };
     return mapping[code] || 1;
  };

  const getCostTransferStep = (code: string) => {
     const mapping: Record<string, number> = { 
         'EXW': 1, 'FCA': 3, 'FAS': 4, 'FOB': 5, 'CFR': 7, 'CIF': 7, 
         'CPT': 7, 'CIP': 7, 'DAP': 7, 'DPU': 8, 'DDP': 8 
     };
     return mapping[code] || 1;
  };

  const handleConsult = async (preset?: string) => {
     const txt = preset || scenario;
     if (!txt) return;
     setScenario(txt);
     setLoading(true);
     const result = await getIncotermsAdvice(txt);
     setAdvice(result);
     setLoading(false);
  };

  return (
    <div className="flex flex-col h-full bg-[#f2f6ff] overflow-y-auto lg:overflow-hidden">
      
      {/* HEADER */}
      <div className="h-auto py-3 lg:h-16 bg-white/60 backdrop-blur-md border-b border-white/50 flex flex-col md:flex-row items-center justify-between px-6 shrink-0 z-20 gap-3">
         <div className="flex items-center gap-3 w-full md:w-auto">
             <div className="p-2 bg-cyan-600 rounded-lg text-white">
                 <HelpCircle size={20} />
             </div>
             <div>
                 <h2 className="text-lg font-bold text-slate-800 leading-none">Incoterms® 2020</h2>
                 <p className="text-[10px] text-slate-500 font-medium mt-0.5">Xalqaro Savdo Qoidalari Gidi</p>
             </div>
         </div>
         <div className="flex bg-slate-100 p-1 rounded-xl w-full md:w-auto justify-between md:justify-start overflow-x-auto">
             <button onClick={() => setActiveTab('VISUAL')} className={clsx("flex-1 md:flex-none px-4 py-2 rounded-lg text-xs font-bold transition flex items-center justify-center gap-2 whitespace-nowrap", activeTab === 'VISUAL' ? "bg-white shadow text-cyan-600" : "text-slate-500")}>
                <Zap size={14}/> Vizual Gid
             </button>
             <button onClick={() => setActiveTab('AI')} className={clsx("flex-1 md:flex-none px-4 py-2 rounded-lg text-xs font-bold transition flex items-center justify-center gap-2 whitespace-nowrap", activeTab === 'AI' ? "bg-white shadow text-cyan-600" : "text-slate-500")}>
                <Anchor size={14}/> AI Maslahatchi
             </button>
             <button onClick={() => setActiveTab('COMPARE')} className={clsx("flex-1 md:flex-none px-4 py-2 rounded-lg text-xs font-bold transition flex items-center justify-center gap-2 whitespace-nowrap", activeTab === 'COMPARE' ? "bg-white shadow text-cyan-600" : "text-slate-500")}>
                <ArrowRight size={14}/> Taqqoslash
             </button>
         </div>
      </div>

      <div className="flex-1 overflow-hidden p-4 lg:p-6 flex flex-col lg:flex-row gap-6 h-full">
          
          {/* LEFT SIDEBAR (Term Selection for Visual/Compare) */}
          {activeTab !== 'AI' && (
             <div className="w-full lg:w-64 bg-white rounded-[1.5rem] shadow-sm border border-slate-100 flex flex-col overflow-hidden shrink-0 h-[200px] lg:h-full">
                 <div className="p-4 bg-slate-50 border-b border-slate-100">
                     <h3 className="text-xs font-bold text-slate-400 uppercase">Terminlar Ro'yxati</h3>
                 </div>
                 <div className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar">
                     {INCOTERMS_DATA.map(term => (
                         <button 
                             key={term.code}
                             onClick={() => setSelectedTerm(term.code)}
                             className={clsx(
                                 "w-full flex items-center justify-between p-3 rounded-xl text-left transition-all border",
                                 selectedTerm === term.code 
                                    ? "bg-cyan-50 border-cyan-200 text-cyan-700 shadow-sm" 
                                    : "bg-white border-transparent hover:bg-slate-50 text-slate-600"
                             )}
                         >
                             <div>
                                 <span className="font-black text-sm block">{term.code}</span>
                                 <span className="text-[10px] opacity-70 font-medium">{term.name}</span>
                             </div>
                             {term.group === 'SEA' && <Ship size={14} className="opacity-40"/>}
                         </button>
                     ))}
                 </div>
             </div>
          )}

          {/* MAIN CONTENT AREA */}
          <div className="flex-1 flex flex-col overflow-hidden bg-white/40 rounded-[2rem] border border-white/60 backdrop-blur-sm shadow-xl relative min-h-[400px]">
              
              {/* --- TAB 1: VISUALIZER --- */}
              {activeTab === 'VISUAL' && (
                  <div className="flex-1 flex flex-col p-4 md:p-8 overflow-y-auto">
                      <div className="text-center mb-10">
                          <h1 className="text-4xl md:text-6xl font-black text-slate-800 tracking-tighter mb-2">{selectedTerm}</h1>
                          <p className="text-sm md:text-lg text-slate-500 font-medium max-w-2xl mx-auto">
                             {INCOTERMS_DATA.find(t => t.code === selectedTerm)?.desc}
                          </p>
                      </div>

                      {/* Interactive Pipeline */}
                      <div className="relative py-12 px-4 mb-12 bg-white rounded-[2rem] shadow-sm border border-slate-100 overflow-x-auto">
                          {/* Connection Line */}
                          <div className="absolute top-1/2 left-0 w-full min-w-[600px] h-2 bg-slate-100 -translate-y-1/2 z-0"></div>
                          
                          {/* Steps */}
                          <div className="relative z-10 flex justify-between min-w-[600px]">
                              {LOGISTICS_STEPS.map((step, idx) => {
                                  const riskStep = getRiskTransferStep(selectedTerm);
                                  const costStep = getCostTransferStep(selectedTerm);
                                  
                                  const isSellerRisk = step.id <= riskStep;
                                  const isSellerCost = step.id <= costStep;
                                  
                                  // Determine visual state
                                  // Seller pays & risks -> Blue
                                  // Seller pays but Buyer risks -> Cyan/Striped
                                  // Buyer pays & risks -> Emerald (Green)

                                  let statusColor = "bg-slate-200 text-slate-400";
                                  if (isSellerCost) statusColor = "bg-blue-600 text-white shadow-lg shadow-blue-200";
                                  else statusColor = "bg-emerald-500 text-white shadow-lg shadow-emerald-200";
                                  
                                  // Special case: Risk transfers before Cost (e.g. CIP/CPT)
                                  const isRiskTransferred = !isSellerRisk;

                                  return (
                                      <div key={step.id} className="flex flex-col items-center group relative px-2">
                                          <div className={clsx(
                                              "w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500 z-20 relative",
                                              statusColor
                                          )}>
                                              <step.icon size={20} />
                                              {/* Transfer Marker */}
                                              {step.id === riskStep && (
                                                  <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-amber-500 text-white text-[10px] font-bold px-2 py-1 rounded shadow animate-bounce whitespace-nowrap z-30">
                                                      ⚠️ Xavf o'tish nuqtasi
                                                  </div>
                                              )}
                                          </div>
                                          
                                          <p className="text-[10px] font-bold text-slate-500 mt-4 uppercase text-center max-w-[80px]">
                                              {step.label}
                                          </p>

                                          {/* Hover Info */}
                                          <div className="absolute top-16 bg-white p-3 rounded-xl shadow-xl border border-slate-100 opacity-0 group-hover:opacity-100 transition-opacity z-50 pointer-events-none w-48 text-center hidden md:block">
                                              <p className="text-xs font-bold text-slate-800 mb-1">{step.label}</p>
                                              <div className="text-[10px] space-y-1">
                                                  <div className="flex justify-between">
                                                      <span className="text-slate-400">Xarajat:</span>
                                                      <span className={isSellerCost ? "text-blue-600 font-bold" : "text-emerald-600 font-bold"}>
                                                          {isSellerCost ? "Sotuvchi" : "Xaridor"}
                                                      </span>
                                                  </div>
                                                  <div className="flex justify-between">
                                                      <span className="text-slate-400">Xavf:</span>
                                                      <span className={!isRiskTransferred ? "text-blue-600 font-bold" : "text-emerald-600 font-bold"}>
                                                          {!isRiskTransferred ? "Sotuvchi" : "Xaridor"}
                                                      </span>
                                                  </div>
                                              </div>
                                          </div>
                                      </div>
                                  );
                              })}
                          </div>
                      </div>

                      {/* Legend */}
                      <div className="flex flex-col md:flex-row justify-center gap-4 md:gap-8">
                          <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 rounded-xl border border-blue-100">
                              <div className="w-4 h-4 rounded bg-blue-600"></div>
                              <span className="text-xs font-bold text-blue-800">Sotuvchi Mas'uliyati</span>
                          </div>
                          <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 rounded-xl border border-emerald-100">
                              <div className="w-4 h-4 rounded bg-emerald-500"></div>
                              <span className="text-xs font-bold text-emerald-800">Xaridor Mas'uliyati</span>
                          </div>
                          <div className="flex items-center gap-2 px-4 py-2 bg-amber-50 rounded-xl border border-amber-100">
                              <div className="w-4 h-4 rounded-full bg-amber-500"></div>
                              <span className="text-xs font-bold text-amber-800">Xavf O'tish Nuqtasi</span>
                          </div>
                      </div>
                  </div>
              )}

              {/* --- TAB 2: AI ADVISOR --- */}
              {activeTab === 'AI' && (
                  <div className="flex-1 flex flex-col lg:flex-row gap-6 p-4 md:p-8 overflow-y-auto">
                      <div className="w-full lg:w-1/2 flex flex-col gap-6 shrink-0">
                           <div className="bg-white p-6 md:p-8 rounded-[2rem] shadow-sm border border-slate-100">
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600">
                                        <Zap size={24}/>
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-slate-800 text-lg">AI Maslahatchi</h3>
                                        <p className="text-sm text-slate-500">Savdo vaziyatingizni tasvirlab bering</p>
                                    </div>
                                </div>
                                
                                <textarea 
                                   className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl text-sm min-h-[140px] focus:bg-white focus:border-indigo-500 outline-none transition-colors mb-4 resize-none"
                                   placeholder="Masalan: Men Xitoydan (Guangzhou) Toshkentga temir yo'l orqali mato olib kelmoqchiman. Sug'urtani o'zim to'layman, lekin tashishni sotuvchi tashkillashtirsin."
                                   value={scenario}
                                   onChange={(e) => setScenario(e.target.value)}
                                />
                                
                                <div className="flex gap-2 mb-6 overflow-x-auto no-scrollbar pb-2">
                                    <button onClick={() => handleConsult("Xitoydan (Dengiz) qurilish mollari importi. Portgacha yetkazib berishsin.")} className="whitespace-nowrap px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs font-bold text-slate-600 border border-slate-200">
                                        🚢 Xitoy Dengiz Import
                                    </button>
                                    <button onClick={() => handleConsult("Turkiyadan (Avto) kiyim-kechak. Omborimga kelishi kerak.")} className="whitespace-nowrap px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs font-bold text-slate-600 border border-slate-200">
                                        🚚 Turkiya Avto
                                    </button>
                                </div>

                                <button 
                                   onClick={() => handleConsult()}
                                   disabled={loading || !scenario}
                                   className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold hover:bg-indigo-700 transition flex items-center justify-center gap-2 shadow-lg shadow-indigo-200 disabled:opacity-70"
                                >
                                   {loading ? 'Tahlil qilinmoqda...' : 'Eng Yaxshi Terminni Topish'} 
                                   {!loading && <ArrowRight size={18}/>}
                                </button>
                           </div>
                      </div>

                      <div className="w-full lg:w-1/2 flex flex-col">
                           {advice ? (
                              <div className="bg-indigo-50 border border-indigo-100 p-6 md:p-8 rounded-[2rem] h-full overflow-y-auto animate-in fade-in slide-in-from-right-4">
                                   <div className="flex justify-between items-start mb-6">
                                       <div>
                                           <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest">Tavsiya</span>
                                           <h2 className="text-5xl font-black text-indigo-900 mt-1">{advice.code}</h2>
                                           <p className="text-indigo-700 font-medium">{advice.name}</p>
                                       </div>
                                       <div className="bg-white p-3 rounded-full shadow-sm text-indigo-600">
                                           <Check size={24} />
                                       </div>
                                   </div>
                                   
                                   <div className="space-y-4">
                                       <div className="bg-white/60 p-5 rounded-2xl border border-white/50">
                                           <p className="text-sm text-slate-700 leading-relaxed font-medium">
                                               {advice.recommendationReason}
                                           </p>
                                       </div>

                                       <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                           <div className="bg-white p-4 rounded-xl border border-indigo-100">
                                               <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Xavf O'tishi</p>
                                               <p className="text-sm font-bold text-slate-800">{advice.riskTransfer}</p>
                                           </div>
                                           <div className="bg-white p-4 rounded-xl border border-indigo-100">
                                               <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Xarajatlar</p>
                                               <p className="text-sm font-bold text-slate-800">{advice.costResponsibility}</p>
                                           </div>
                                       </div>
                                   </div>
                              </div>
                           ) : (
                              <div className="h-full min-h-[300px] flex flex-col items-center justify-center text-slate-300 border-2 border-dashed border-slate-200 rounded-[2rem]">
                                  <Info size={48} className="mb-4 opacity-50"/>
                                  <p className="font-bold">Natija bu yerda ko'rinadi</p>
                              </div>
                           )}
                      </div>
                  </div>
              )}

              {/* --- TAB 3: COMPARE --- */}
              {activeTab === 'COMPARE' && (
                  <div className="flex-1 flex flex-col p-4 md:p-8 overflow-y-auto">
                      <div className="flex flex-col md:flex-row items-center justify-center gap-4 md:gap-8 mb-10">
                          <div className="w-full md:w-64">
                              <label className="text-xs font-bold text-slate-400 uppercase mb-2 block text-center">Termin A</label>
                              <select 
                                value={compareTermA} 
                                onChange={(e) => setCompareTermA(e.target.value)}
                                className="w-full p-4 text-center text-2xl font-black bg-white border border-slate-200 rounded-2xl shadow-sm outline-none appearance-none cursor-pointer hover:border-blue-500 focus:border-blue-500"
                              >
                                  {INCOTERMS_DATA.map(t => <option key={t.code} value={t.code}>{t.code}</option>)}
                              </select>
                          </div>
                          
                          <div className="text-slate-300 rotate-90 md:rotate-0">
                              <ArrowRight size={32}/>
                          </div>

                          <div className="w-full md:w-64">
                              <label className="text-xs font-bold text-slate-400 uppercase mb-2 block text-center">Termin B</label>
                              <select 
                                value={compareTermB} 
                                onChange={(e) => setCompareTermB(e.target.value)}
                                className="w-full p-4 text-center text-2xl font-black bg-white border border-slate-200 rounded-2xl shadow-sm outline-none appearance-none cursor-pointer hover:border-emerald-500 focus:border-emerald-500"
                              >
                                  {INCOTERMS_DATA.map(t => <option key={t.code} value={t.code}>{t.code}</option>)}
                              </select>
                          </div>
                      </div>

                      <div className="bg-white rounded-[2rem] shadow-sm border border-slate-100 overflow-x-auto">
                          <table className="w-full min-w-[500px]">
                              <thead>
                                  <tr className="bg-slate-50 text-slate-500 text-xs uppercase font-bold">
                                      <th className="px-6 py-4 text-left w-1/3">Kriteriya</th>
                                      <th className="px-6 py-4 text-center w-1/3 bg-blue-50/50 text-blue-800">{compareTermA}</th>
                                      <th className="px-6 py-4 text-center w-1/3 bg-emerald-50/50 text-emerald-800">{compareTermB}</th>
                                  </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100">
                                  {[
                                      { l: 'Asosiy Transport', k: 'mainCarriage' },
                                      { l: 'Sug\'urta', k: 'insurance' },
                                      { l: 'Import Bojxona', k: 'customs' },
                                      { l: 'Tushirish', k: 'unloading' }
                                  ].map((row, i) => {
                                      // Mock comparison logic (simplified)
                                      const getVal = (code: string, key: string) => {
                                          const step = getCostTransferStep(code);
                                          // Simple heuristic based on step
                                          if (key === 'mainCarriage') return step >= 5 ? 'Sotuvchi' : 'Xaridor';
                                          if (key === 'insurance') return (code === 'CIF' || code === 'CIP' || code === 'DDP') ? 'Sotuvchi' : 'Xaridor';
                                          if (key === 'customs') return code === 'DDP' ? 'Sotuvchi' : 'Xaridor';
                                          if (key === 'unloading') return code === 'DPU' ? 'Sotuvchi' : 'Xaridor';
                                          return '-';
                                      }

                                      return (
                                          <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                                              <td className="px-6 py-4 font-bold text-slate-700">{row.l}</td>
                                              <td className={clsx("px-6 py-4 text-center font-medium", getVal(compareTermA, row.k) === 'Sotuvchi' ? "text-blue-600" : "text-emerald-600")}>
                                                  {getVal(compareTermA, row.k)}
                                              </td>
                                              <td className={clsx("px-6 py-4 text-center font-medium", getVal(compareTermB, row.k) === 'Sotuvchi' ? "text-blue-600" : "text-emerald-600")}>
                                                  {getVal(compareTermB, row.k)}
                                              </td>
                                          </tr>
                                      )
                                  })}
                                  {/* Risk Meter Comparison */}
                                  <tr>
                                      <td className="px-6 py-4 font-bold text-slate-700">Sotuvchi Xatari (Risk)</td>
                                      <td className="px-6 py-4">
                                          <div className="w-32 h-2 bg-slate-100 rounded-full mx-auto overflow-hidden">
                                              <div 
                                                className="h-full bg-blue-500 rounded-full" 
                                                style={{width: `${(INCOTERMS_DATA.find(t=>t.code===compareTermA)?.sellerRisk || 0) * 10}%`}}
                                              ></div>
                                          </div>
                                          <p className="text-[10px] text-center text-slate-400 mt-1">{INCOTERMS_DATA.find(t=>t.code===compareTermA)?.sellerRisk}/10</p>
                                      </td>
                                      <td className="px-6 py-4">
                                          <div className="w-32 h-2 bg-slate-100 rounded-full mx-auto overflow-hidden">
                                              <div 
                                                className="h-full bg-emerald-500 rounded-full" 
                                                style={{width: `${(INCOTERMS_DATA.find(t=>t.code===compareTermB)?.sellerRisk || 0) * 10}%`}}
                                              ></div>
                                          </div>
                                          <p className="text-[10px] text-center text-slate-400 mt-1">{INCOTERMS_DATA.find(t=>t.code===compareTermB)?.sellerRisk}/10</p>
                                      </td>
                                  </tr>
                              </tbody>
                          </table>
                      </div>
                  </div>
              )}

          </div>
      </div>
    </div>
  );
};

export default IncotermsGuide;