
import React, { useState, useEffect } from 'react';
import { 
  Calculator, RefreshCw, DollarSign, Truck, Shield, AlertCircle, 
  Save, Download, Plus, Trash2, ChevronRight, FileCheck, Info,
  TrendingUp, PieChart as PieIcon, Settings, Copy, ArrowDownCircle, ArrowUpCircle, Sparkles, BoxSelect, Car, Zap, Fuel
} from 'lucide-react';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend 
} from 'recharts';
import { useSearchParams } from 'react-router-dom';
import clsx from 'clsx';
import { searchHsCodesSemantic } from '../services/geminiService';

// --- TYPES ---
type Currency = 'USD' | 'EUR' | 'CNY' | 'RUB';
type Origin = 'OTHER' | 'CIS' | 'VN' | 'UZ'; 
type CustomsMode = 'IM_40' | 'IM_70' | 'IM_74';
type Direction = 'IMPORT' | 'EXPORT';
type ProductType = 'GENERAL' | 'AUTO';
type FuelType = 'PETROL' | 'DIESEL' | 'ELECTRIC' | 'HYBRID';

interface CalculationScenario {
  id: string;
  name: string;
  direction: Direction;
  productType: ProductType; // NEW: Auto vs General
  
  // General Props
  productName?: string; 
  hsCode: string;
  price: number;
  currency: Currency;
  
  // Auto Specifics
  engineVolume?: number; // sm3
  manufactureYear?: number;
  fuelType?: FuelType;
  
  // Logistics
  transportCost: number;
  insuranceCost: number;
  otherCost: number;
  
  // Settings
  origin: Origin;
  hasCertificate: boolean; 
  mode: CustomsMode;
  
  // Rates
  vatRate: number;
  dutyRate: number; 
  exciseRate: number;
  customsFeeRate: number;
  
  // Results (Dynamic)
  resultDuty: number;
  resultExcise: number;
  resultVat: number;
  resultFee: number;
  totalCost: number;
  calculationNote?: string;
}

// --- CONSTANTS ---
const RATES: Record<Currency, number> = { USD: 12850.00, EUR: 14120.50, CNY: 1785.30, RUB: 138.50 };
const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#6366f1'];

const DEFAULT_SCENARIO: CalculationScenario = {
  id: 'default',
  name: 'Yangi Hisob',
  direction: 'IMPORT',
  productType: 'GENERAL',
  productName: '',
  hsCode: '',
  price: 0,
  currency: 'USD',
  engineVolume: 0,
  manufactureYear: new Date().getFullYear(),
  fuelType: 'PETROL',
  transportCost: 0,
  insuranceCost: 0,
  otherCost: 0,
  origin: 'OTHER',
  hasCertificate: false,
  mode: 'IM_40',
  vatRate: 12,
  dutyRate: 10,
  exciseRate: 0,
  customsFeeRate: 0.2,
  resultDuty: 0,
  resultExcise: 0,
  resultVat: 0,
  resultFee: 0,
  totalCost: 0
};

const CustomsCalculator = () => {
  const [searchParams] = useSearchParams();
  
  // State
  const [scenarios, setScenarios] = useState<CalculationScenario[]>([
    { ...DEFAULT_SCENARIO, id: '1', name: 'Asosiy Variant' }
  ]);
  const [activeId, setActiveId] = useState<string>('1');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [isLtlMode, setIsLtlMode] = useState(false);

  // Active Scenario Accessor
  const activeScenario = scenarios.find(s => s.id === activeId) || scenarios[0];
  
  const updateActive = (updates: Partial<CalculationScenario>) => {
    setScenarios(prev => {
        const updatedScenarios = prev.map(s => {
            if (s.id === activeId) {
                const newS = { ...s, ...updates };
                // Recalculate immediately
                return performCalculation(newS);
            }
            return s;
        });
        return updatedScenarios;
    });
  };

  // --- CALCULATION ENGINE (THE BRAIN) ---
  const performCalculation = (s: CalculationScenario): CalculationScenario => {
      const exRate = RATES[s.currency];
      const currentYear = new Date().getFullYear();
      
      // 1. Customs Value (CIP) in UZS
      const productValueUZS = s.price * exRate;
      const transportUZS = (isLtlMode ? s.transportCost * 0.5 : s.transportCost) * exRate;
      const insuranceUZS = s.insuranceCost * exRate;
      const otherUZS = s.otherCost * exRate;
      const customsValue = productValueUZS + transportUZS + insuranceUZS + otherUZS;

      let calculatedDuty = 0;
      let calculatedExcise = 0;
      let calculatedVat = 0;
      let calculatedFee = 0;
      let note = "";

      // --- LOGIC: AUTOMOBILES ---
      if (s.productType === 'AUTO') {
          const age = currentYear - (s.manufactureYear || currentYear);
          const volume = s.engineVolume || 0;

          // A. ELECTRIC VEHICLES (8703 80)
          if (s.fuelType === 'ELECTRIC') {
              s.dutyRate = 0;
              s.exciseRate = 0;
              // VAT depends on commercial vs private use, generally 0% for pure EV import often
              // For safety in calculator, we keep VAT user-editable, but suggest 0 if it's a known exemption
              // Current UZ Law: Import of EV is Duty Free, Excise Free. VAT is Free for individuals often.
              note = "Elektromobillar uchun Boj va Aksiz 0%.";
          } 
          // B. HYBRID
          else if (s.fuelType === 'HYBRID') {
              // Simplified logic: Usually lower duty 
              s.dutyRate = (age <= 1) ? 0 : 15; // Example benefit for new
              s.exciseRate = 0;
              note = "Gibrid avtomobillar uchun pasaytirilgan stavkalar.";
          }
          // C. PETROL / DIESEL
          else {
              // OLD CARS (>3 years) - Prohibitive rates
              if (age > 3) {
                  s.dutyRate = 40; // Base ad valorem
                  // Specific rate logic is complex, approximating here for UI
                  const specificRate = volume * 3; // Approx $3 per cc
                  calculatedDuty = Math.max(customsValue * 0.4, (specificRate * exRate)); 
                  note = "Eski avtomobil (>3 yil). Yuqori stavkalar qo'llaniladi.";
              } else {
                  // NEW CARS
                  if (volume < 1200) {
                      s.dutyRate = 15;
                  } else if (volume > 3000) {
                      s.dutyRate = 30;
                      s.exciseRate = 20; // Luxury tax approx
                  } else {
                      s.dutyRate = 15; // Standard
                  }
                  note = "Yangi avtomobil stavkalari.";
              }
          }

          // Override if specific rates weren't calculated manually above
          if (calculatedDuty === 0 && s.productType === 'AUTO' && s.fuelType !== 'ELECTRIC') {
             calculatedDuty = customsValue * (s.dutyRate / 100);
             // Add Specific Duty Component simulation ($ per cc) if needed, but keeping simple for generic calculator
             if (s.fuelType === 'PETROL' && volume > 0) {
                 // UZ Law often has: 15% + $0.8/cc
                 const specificDutyUSD = volume * 0.8; 
                 calculatedDuty += (specificDutyUSD * exRate);
             }
          }

      } else {
          // --- LOGIC: GENERAL GOODS ---
          // ST-1 Certificate Logic
          if (s.origin === 'CIS' && s.hasCertificate && s.direction === 'IMPORT') {
              s.dutyRate = 0;
              note = "ST-1 sertifikati asosida Boj 0% (Erkin savdo zonasi).";
          }
          calculatedDuty = customsValue * (s.dutyRate / 100);
      }

      // Manual Override Safety
      if (s.productType === 'AUTO' && s.fuelType === 'ELECTRIC') calculatedDuty = 0;

      // EXCISE
      const exciseBase = customsValue + calculatedDuty;
      calculatedExcise = exciseBase * (s.exciseRate / 100);

      // VAT (Base = Value + Duty + Excise)
      const vatBase = customsValue + calculatedDuty + calculatedExcise;
      calculatedVat = vatBase * (s.vatRate / 100);

      // FEE (0.2% of Customs Value)
      calculatedFee = customsValue * (s.customsFeeRate / 100);

      // EXPORT OVERRIDES
      if (s.direction === 'EXPORT') {
          calculatedDuty = 0;
          calculatedVat = 0; // Zero rated
          calculatedExcise = 0;
          calculatedFee = customsValue * 0.001; // Lower fee often
          note = "Eksport rejimida Boj va QQS undirilmaydi.";
      }

      return {
          ...s,
          resultDuty: calculatedDuty,
          resultExcise: calculatedExcise,
          resultVat: calculatedVat,
          resultFee: calculatedFee,
          totalCost: customsValue + calculatedDuty + calculatedExcise + calculatedVat + calculatedFee,
          calculationNote: note
      };
  };

  // Effect: Pre-fill from URL
  useEffect(() => {
    const codeParam = searchParams.get('code');
    const nameParam = searchParams.get('name'); 

    const updates: Partial<CalculationScenario> = {};

    if (codeParam) {
       updates.hsCode = codeParam;
       if (codeParam.startsWith('8703')) {
           updates.productType = 'AUTO';
           updates.exciseRate = 15;
           updates.dutyRate = 15; // Base
       } else {
           updates.productType = 'GENERAL';
       }
    }

    if (nameParam) {
        updates.productName = nameParam;
        if (nameParam.toLowerCase().includes('elektro') || nameParam.toLowerCase().includes('byd')) {
            updates.productType = 'AUTO';
            updates.fuelType = 'ELECTRIC';
        }
    }

    if (Object.keys(updates).length > 0) {
        updateActive(updates);
    }
  }, [searchParams]);

  const handleAiDetect = async () => {
    if (!activeScenario.productName) return;
    setIsAiLoading(true);
    try {
        const results = await searchHsCodesSemantic(activeScenario.productName);
        if (results && results.length > 0) {
            const code = results[0].code;
            const isCar = code.startsWith('8703');
            updateActive({ 
                hsCode: code, 
                productType: isCar ? 'AUTO' : 'GENERAL'
            });
        }
    } catch (e) {
        console.error("AI Error", e);
    } finally {
        setIsAiLoading(false);
    }
  };

  // --- CHART DATA ---
  const chartData = [
    { name: 'Tovar Qiymati', value: activeScenario.price * RATES[activeScenario.currency] },
    { name: 'Boj (Duty)', value: activeScenario.resultDuty },
    { name: 'QQS (VAT)', value: activeScenario.resultVat },
    { name: 'Boshqa', value: activeScenario.resultExcise + activeScenario.resultFee },
  ].filter(d => d.value > 0);

  const addNewScenario = () => {
    const newId = Date.now().toString();
    setScenarios([...scenarios, { ...DEFAULT_SCENARIO, id: newId, name: `Variant ${scenarios.length + 1}` }]);
    setActiveId(newId);
  };

  const deleteScenario = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (scenarios.length === 1) return;
    const newScenarios = scenarios.filter(s => s.id !== id);
    setScenarios(newScenarios);
    if (activeId === id) setActiveId(newScenarios[0].id);
  };

  const duplicateScenario = () => {
    const newId = Date.now().toString();
    setScenarios([...scenarios, { ...activeScenario, id: newId, name: `${activeScenario.name} (Nusxa)` }]);
    setActiveId(newId);
  }

  return (
    <div className="flex flex-col lg:flex-row h-full bg-[#f2f6ff] overflow-y-auto lg:overflow-hidden">
        
        {/* SIDEBAR: SCENARIOS */}
        <div className={clsx(
            "bg-white border-b lg:border-r border-slate-200 flex flex-col transition-all duration-300 shrink-0 z-20", 
            isSidebarOpen ? "w-full lg:w-72 h-auto lg:h-full absolute lg:static inset-0 lg:inset-auto" : "w-full lg:w-16 h-auto lg:h-full"
        )}>
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                {isSidebarOpen ? (
                    <h3 className="font-bold text-slate-800 flex items-center gap-2">
                        <Calculator size={18} className="text-blue-600"/> Hisoblar
                    </h3>
                ) : (
                    <Calculator size={24} className="mx-auto text-blue-600 hidden lg:block"/>
                )}
                <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="text-slate-400 hover:text-blue-600 lg:block">
                    {isSidebarOpen ? <ChevronRight size={18} className="rotate-180"/> : <ChevronRight size={18}/>}
                </button>
            </div>
            
            <div className={clsx("flex-1 p-2 custom-scrollbar", isSidebarOpen ? "overflow-y-auto" : "hidden lg:block lg:overflow-y-auto", "flex lg:flex-col gap-2 overflow-x-auto lg:overflow-x-hidden")}>
                {scenarios.map(sc => (
                    <div 
                        key={sc.id}
                        onClick={() => { setActiveId(sc.id); if(window.innerWidth < 1024) setIsSidebarOpen(false); }}
                        className={clsx(
                            "rounded-xl p-3 cursor-pointer transition-all border group relative shrink-0 min-w-[150px] lg:min-w-0",
                            activeId === sc.id ? "bg-blue-50 border-blue-200 shadow-sm" : "bg-white border-transparent hover:bg-slate-50"
                        )}
                    >
                        {isSidebarOpen ? (
                            <>
                                <div className="flex justify-between items-start mb-1">
                                    <span className={clsx("font-bold text-sm truncate pr-6", activeId === sc.id ? "text-blue-700" : "text-slate-700")}>
                                        {sc.name}
                                    </span>
                                    {scenarios.length > 1 && (
                                        <button onClick={(e) => deleteScenario(sc.id, e)} className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-500 absolute right-2 top-3">
                                            <Trash2 size={14}/>
                                        </button>
                                    )}
                                </div>
                                <div className="text-[10px] text-slate-500 font-medium flex justify-between">
                                    <span>{sc.currency} {sc.price.toLocaleString()}</span>
                                    <span className={clsx("uppercase font-bold text-[9px]", sc.direction === 'EXPORT' ? "text-emerald-500" : "text-blue-500")}>
                                        {sc.direction}
                                    </span>
                                </div>
                            </>
                        ) : (
                            <div className="text-center font-bold text-xs text-slate-600">
                                {sc.name.substring(0,2).toUpperCase()}
                            </div>
                        )}
                    </div>
                ))}
                 <button onClick={addNewScenario} className={clsx("flex items-center justify-center gap-2 bg-slate-100 text-slate-600 rounded-xl py-2.5 px-4 font-bold hover:bg-slate-200 transition shrink-0 min-w-[50px] lg:w-full lg:mt-2", !isSidebarOpen && "lg:px-0")}>
                    <Plus size={18}/> {isSidebarOpen && <span className="hidden lg:inline">Yangi</span>}
                </button>
            </div>
        </div>

        {/* MAIN CONTENT */}
        <div className="flex-1 flex flex-col h-full overflow-hidden relative min-w-0">
            
            {/* TOP BAR */}
            <div className="h-auto py-2 lg:h-14 bg-white/60 backdrop-blur-md border-b border-white/50 flex flex-col lg:flex-row items-center justify-between px-4 lg:px-6 shrink-0 gap-3">
                <div className="flex items-center gap-4 overflow-x-auto w-full lg:w-auto no-scrollbar pb-1 lg:pb-0">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-600 bg-white px-3 py-1.5 rounded-lg border border-slate-100 shadow-sm whitespace-nowrap">
                        <img src="https://flagcdn.com/w20/us.png" alt="US" className="w-4 rounded-[2px]"/>
                        <span>USD: {RATES.USD.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-600 bg-white px-3 py-1.5 rounded-lg border border-slate-100 shadow-sm whitespace-nowrap">
                        <img src="https://flagcdn.com/w20/eu.png" alt="EU" className="w-4 rounded-[2px]"/>
                        <span>EUR: {RATES.EUR.toLocaleString()}</span>
                    </div>
                </div>

                <div className="flex items-center gap-2 w-full lg:w-auto justify-end">
                    <button onClick={duplicateScenario} className="p-2 text-slate-500 hover:text-blue-600 hover:bg-white rounded-lg transition" title="Nusxalash"><Copy size={18}/></button>
                    <button className="p-2 text-slate-500 hover:text-blue-600 hover:bg-white rounded-lg transition" title="PDF Yuklash"><Download size={18}/></button>
                </div>
            </div>

            {/* SCROLLABLE WORKSPACE */}
            <div className="flex-1 overflow-y-auto p-4 lg:p-6 custom-scrollbar pb-24 lg:pb-6">
                <div className="max-w-6xl mx-auto space-y-6">
                    
                    {/* TITLE & DIRECTION TOGGLE */}
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                        <input 
                            value={activeScenario.name}
                            onChange={(e) => updateActive({name: e.target.value})}
                            className="text-2xl font-bold text-slate-800 bg-transparent border-none outline-none focus:ring-0 placeholder:text-slate-300 w-full md:w-auto"
                            placeholder="Variant Nomini Kiriting..."
                        />
                        
                        <div className="flex bg-slate-100 p-1 rounded-xl shrink-0 w-full md:w-auto">
                            <button 
                                onClick={() => updateActive({direction: 'IMPORT'})} 
                                className={clsx("flex-1 md:flex-none justify-center px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2", activeScenario.direction === 'IMPORT' ? "bg-white shadow text-blue-600" : "text-slate-500 hover:text-slate-700 hover:bg-white/50")}
                            >
                                <ArrowDownCircle size={16}/> Import
                            </button>
                            <button 
                                onClick={() => updateActive({direction: 'EXPORT'})} 
                                className={clsx("flex-1 md:flex-none justify-center px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2", activeScenario.direction === 'EXPORT' ? "bg-white shadow text-emerald-600" : "text-slate-500 hover:text-slate-700 hover:bg-white/50")}
                            >
                                <ArrowUpCircle size={16}/> Eksport
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        
                        {/* LEFT COLUMN: INPUTS (7/12) */}
                        <div className="lg:col-span-7 space-y-6">
                            
                            {/* CARD 1: PRODUCT TYPE & DETAILS */}
                            <div className="bg-white rounded-[1.5rem] p-6 shadow-sm border border-slate-100">
                                
                                {/* Product Category Switch */}
                                <div className="flex gap-2 mb-6 bg-slate-50 p-1 rounded-xl w-full">
                                    <button onClick={() => updateActive({productType: 'GENERAL'})} className={clsx("flex-1 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2", activeScenario.productType === 'GENERAL' ? "bg-white shadow text-indigo-600" : "text-slate-500")}>
                                        <BoxSelect size={16}/> Umumiy Yuklar
                                    </button>
                                    <button onClick={() => updateActive({productType: 'AUTO'})} className={clsx("flex-1 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2", activeScenario.productType === 'AUTO' ? "bg-white shadow text-indigo-600" : "text-slate-500")}>
                                        <Car size={16}/> Avtomobil / Moto
                                    </button>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="sm:col-span-2">
                                        <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 flex justify-between items-center">
                                            <span>{activeScenario.productType === 'AUTO' ? 'Model / Marka' : 'Mahsulot Nomi'}</span>
                                            <button 
                                                onClick={handleAiDetect} 
                                                disabled={isAiLoading || !activeScenario.productName}
                                                className="text-indigo-600 flex items-center gap-1 hover:bg-indigo-50 px-2 py-0.5 rounded transition-colors disabled:opacity-50"
                                            >
                                                {isAiLoading ? <RefreshCw size={12} className="animate-spin"/> : <Sparkles size={12}/>}
                                                {isAiLoading ? 'Qidirilmoqda...' : 'AI Kod'}
                                            </button>
                                        </label>
                                        <input 
                                            value={activeScenario.productName || ''}
                                            onChange={(e) => updateActive({productName: e.target.value})}
                                            onKeyDown={(e) => e.key === 'Enter' && handleAiDetect()}
                                            className="w-full bg-white border border-slate-200 rounded-lg p-3 text-sm font-medium text-slate-800 outline-none focus:border-indigo-500 placeholder:text-slate-300"
                                            placeholder={activeScenario.productType === 'AUTO' ? "Chevrolet Malibu, BYD Song Plus..." : "Masalan: Paxta mato, Noutbuk..."}
                                        />
                                    </div>

                                    {/* AUTO SPECIFIC FIELDS */}
                                    {activeScenario.productType === 'AUTO' && (
                                        <>
                                            <div className="sm:col-span-1">
                                                <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">Yoqilg'i Turi</label>
                                                <div className="grid grid-cols-2 gap-1">
                                                    <button onClick={() => updateActive({fuelType: 'PETROL'})} className={clsx("p-2 text-xs font-bold rounded border", activeScenario.fuelType === 'PETROL' ? "bg-indigo-50 border-indigo-300 text-indigo-700" : "bg-white text-slate-600")}>Benzin</button>
                                                    <button onClick={() => updateActive({fuelType: 'ELECTRIC'})} className={clsx("p-2 text-xs font-bold rounded border flex items-center justify-center gap-1", activeScenario.fuelType === 'ELECTRIC' ? "bg-emerald-50 border-emerald-300 text-emerald-700" : "bg-white text-slate-600")}><Zap size={10}/> Elektr</button>
                                                    <button onClick={() => updateActive({fuelType: 'HYBRID'})} className={clsx("p-2 text-xs font-bold rounded border", activeScenario.fuelType === 'HYBRID' ? "bg-blue-50 border-blue-300 text-blue-700" : "bg-white text-slate-600")}>Gibrid</button>
                                                    <button onClick={() => updateActive({fuelType: 'DIESEL'})} className={clsx("p-2 text-xs font-bold rounded border", activeScenario.fuelType === 'DIESEL' ? "bg-amber-50 border-amber-300 text-amber-700" : "bg-white text-slate-600")}>Dizel</button>
                                                </div>
                                            </div>
                                            <div className="sm:col-span-1 grid grid-cols-2 gap-2">
                                                <div>
                                                    <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">Yili</label>
                                                    <input type="number" value={activeScenario.manufactureYear} onChange={e=>updateActive({manufactureYear: Number(e.target.value)})} className="w-full p-2 border rounded-lg text-sm font-bold"/>
                                                </div>
                                                <div>
                                                    <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">Dvigatel (sm3)</label>
                                                    <input 
                                                        type="number" 
                                                        value={activeScenario.engineVolume} 
                                                        onChange={e=>updateActive({engineVolume: Number(e.target.value)})} 
                                                        disabled={activeScenario.fuelType === 'ELECTRIC'}
                                                        className="w-full p-2 border rounded-lg text-sm font-bold disabled:bg-slate-100 disabled:text-slate-400"
                                                        placeholder={activeScenario.fuelType === 'ELECTRIC' ? '-' : '2000'}
                                                    />
                                                </div>
                                            </div>
                                        </>
                                    )}

                                    <div className="sm:col-span-1">
                                        <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">TIF TN Kod</label>
                                        <input 
                                            value={activeScenario.hsCode}
                                            onChange={(e) => updateActive({hsCode: e.target.value})}
                                            className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-sm font-mono font-bold text-slate-700 outline-none focus:border-blue-500"
                                            placeholder="8703 23 198 1"
                                        />
                                    </div>
                                    <div className="sm:col-span-1">
                                        <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">Kelib Chiqish (Origin)</label>
                                        <select 
                                            value={activeScenario.origin}
                                            onChange={(e) => updateActive({origin: e.target.value as Origin})}
                                            className="w-full bg-white border border-slate-200 rounded-lg p-3 text-sm font-bold text-slate-700 outline-none h-[46px]"
                                        >
                                            <option value="OTHER">Boshqa Davlatlar</option>
                                            <option value="CIS">MDH (Rossiya, Qozog'iston...)</option>
                                            <option value="VN">Vyetnam (Free Trade)</option>
                                        </select>
                                    </div>

                                    <div className="sm:col-span-1">
                                        <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">Qiymati</label>
                                        <input 
                                            type="number"
                                            value={activeScenario.price || ''}
                                            onChange={(e) => updateActive({price: Number(e.target.value)})}
                                            className="w-full bg-white border border-slate-200 rounded-lg p-3 text-sm font-bold text-slate-800 outline-none focus:border-emerald-500"
                                            placeholder="0.00"
                                        />
                                    </div>
                                    <div className="sm:col-span-1">
                                        <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">Valyuta</label>
                                        <select 
                                            value={activeScenario.currency}
                                            onChange={(e) => updateActive({currency: e.target.value as Currency})}
                                            className="w-full bg-white border border-slate-200 rounded-lg p-3 text-sm font-bold text-slate-700 outline-none h-[46px]"
                                        >
                                            {Object.keys(RATES).map(c => <option key={c} value={c}>{c}</option>)}
                                        </select>
                                    </div>
                                </div>
                            </div>

                            {/* CARD 2: LOGISTICS */}
                            <div className="bg-white rounded-[1.5rem] p-6 shadow-sm border border-slate-100">
                                <h4 className="font-bold text-slate-800 flex items-center justify-between gap-2 mb-4 border-b border-slate-50 pb-2">
                                    <div className="flex items-center gap-2">
                                        <Truck size={18} className="text-slate-500"/> Logistika
                                    </div>
                                    {/* Feature 10: LTL Groupage */}
                                    <button 
                                        onClick={() => setIsLtlMode(!isLtlMode)}
                                        className={clsx("text-[10px] px-2 py-1 rounded border font-bold flex items-center gap-1", isLtlMode ? "bg-indigo-50 text-indigo-600 border-indigo-200" : "bg-slate-50 text-slate-500 border-slate-200")}
                                    >
                                        <BoxSelect size={12}/> Yig'ma Yuk (LTL)
                                    </button>
                                </h4>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                    <div>
                                        <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">Transport</label>
                                        <input 
                                            type="number"
                                            value={activeScenario.transportCost || ''}
                                            onChange={(e) => updateActive({transportCost: Number(e.target.value)})}
                                            className="w-full bg-white border border-slate-200 rounded-lg p-2 text-sm font-bold text-slate-700 outline-none focus:border-blue-500"
                                            placeholder="0"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">Sug'urta</label>
                                        <input 
                                            type="number"
                                            value={activeScenario.insuranceCost || ''}
                                            onChange={(e) => updateActive({insuranceCost: Number(e.target.value)})}
                                            className="w-full bg-white border border-slate-200 rounded-lg p-2 text-sm font-bold text-slate-700 outline-none focus:border-blue-500"
                                            placeholder="0"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">Boshqa</label>
                                        <input 
                                            type="number"
                                            value={activeScenario.otherCost || ''}
                                            onChange={(e) => updateActive({otherCost: Number(e.target.value)})}
                                            className="w-full bg-white border border-slate-200 rounded-lg p-2 text-sm font-bold text-slate-700 outline-none focus:border-blue-500"
                                            placeholder="0"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* CARD 3: SMART SETTINGS */}
                            <div className="bg-white rounded-[1.5rem] p-6 shadow-sm border border-slate-100">
                                <h4 className="font-bold text-slate-800 flex items-center gap-2 mb-4 border-b border-slate-50 pb-2">
                                    <Settings size={18} className="text-slate-500"/> Stavka Sozlamalari
                                </h4>
                                
                                <div className="space-y-4">
                                    {/* Preference Tip */}
                                    {activeScenario.productType === 'GENERAL' && activeScenario.origin === 'CIS' && (
                                        <div className={clsx("p-4 rounded-xl border flex items-start gap-3 transition-all", activeScenario.hasCertificate ? "bg-emerald-50 border-emerald-100" : "bg-slate-50 border-slate-200")}>
                                            <div onClick={() => updateActive({hasCertificate: !activeScenario.hasCertificate})} className={clsx("w-5 h-5 rounded border flex items-center justify-center cursor-pointer mt-0.5 shrink-0", activeScenario.hasCertificate ? "bg-emerald-500 border-emerald-500 text-white" : "bg-white border-slate-300")}>
                                                {activeScenario.hasCertificate && <FileCheck size={12}/>}
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-slate-800">ST-1 Sertifikati mavjudmi?</p>
                                                <p className="text-xs text-slate-500 mt-1">MDH davlatlari uchun ST-1 sertifikati bo'lsa, boj to'lovi (Duty) 0% bo'ladi.</p>
                                                {activeScenario.hasCertificate && <span className="inline-block mt-2 text-[10px] bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded font-bold">Imtiyoz Qo'llanilmoqda (0% Boj)</span>}
                                            </div>
                                        </div>
                                    )}

                                    {/* Manual Rates */}
                                    <div className="grid grid-cols-3 gap-4">
                                        <div>
                                            <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">Boj (%)</label>
                                            <input 
                                                type="number" 
                                                value={activeScenario.dutyRate} 
                                                onChange={(e) => updateActive({dutyRate: Number(e.target.value)})}
                                                className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-lg p-2 font-bold text-center"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">Aksiz (%)</label>
                                            <input 
                                                type="number" 
                                                value={activeScenario.exciseRate} 
                                                onChange={(e) => updateActive({exciseRate: Number(e.target.value)})}
                                                className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-lg p-2 font-bold text-center"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">QQS (%)</label>
                                            <input 
                                                type="number" 
                                                value={activeScenario.vatRate} 
                                                onChange={(e) => updateActive({vatRate: Number(e.target.value)})}
                                                className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-lg p-2 font-bold text-center"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                        </div>

                        {/* RIGHT COLUMN: RESULTS (5/12) */}
                        <div className="lg:col-span-5 space-y-6">
                            
                            {/* TOTAL CARD */}
                            <div className="glass-card !bg-slate-900 !border-slate-800 text-white rounded-[2rem] p-6 shadow-2xl relative overflow-hidden group">
                                <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
                                    <Calculator size={120} />
                                </div>
                                <div className="relative z-10">
                                    <h3 className="text-slate-400 font-bold uppercase text-xs tracking-widest mb-2">Jami To'lanadigan Summa</h3>
                                    <div className="text-4xl lg:text-5xl font-mono font-bold text-emerald-400 mb-6 tracking-tight">
                                        {(activeScenario.resultDuty + activeScenario.resultExcise + activeScenario.resultVat + activeScenario.resultFee).toLocaleString(undefined, {maximumFractionDigits: 0})} <span className="text-lg text-emerald-600 font-sans">UZS</span>
                                    </div>
                                    
                                    {activeScenario.calculationNote && (
                                        <div className="mb-4 bg-white/10 p-3 rounded-lg flex items-start gap-2">
                                            <Info size={16} className="text-emerald-300 mt-0.5 shrink-0"/>
                                            <p className="text-xs text-emerald-100">{activeScenario.calculationNote}</p>
                                        </div>
                                    )}

                                    <div className="space-y-3 bg-white/5 rounded-xl p-4 backdrop-blur-sm border border-white/10">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-slate-300 font-bold">Jami Xarajat</span>
                                            <span className="font-mono font-bold text-white">{activeScenario.totalCost.toLocaleString(undefined, {maximumFractionDigits: 0})} UZS</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* DETAILED TABLE */}
                            <div className="bg-white rounded-[1.5rem] p-0 shadow-sm border border-slate-100 overflow-x-auto">
                                <table className="w-full text-sm text-left min-w-[300px]">
                                    <thead className="bg-slate-50 text-slate-500 font-bold text-xs uppercase">
                                        <tr>
                                            <th className="px-6 py-3">To'lov Turi</th>
                                            <th className="px-6 py-3 text-center">Stavka</th>
                                            <th className="px-6 py-3 text-right">Summa (UZS)</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        <tr className="hover:bg-blue-50/50">
                                            <td className="px-6 py-3 font-medium text-slate-700">Boj (Duty)</td>
                                            <td className="px-6 py-3 text-center text-slate-500">{activeScenario.dutyRate}%</td>
                                            <td className="px-6 py-3 text-right font-mono font-bold text-slate-800">{activeScenario.resultDuty.toLocaleString(undefined, {maximumFractionDigits: 0})}</td>
                                        </tr>
                                        <tr className="hover:bg-blue-50/50">
                                            <td className="px-6 py-3 font-medium text-slate-700">Aksiz (Excise)</td>
                                            <td className="px-6 py-3 text-center text-slate-500">{activeScenario.exciseRate}%</td>
                                            <td className="px-6 py-3 text-right font-mono font-bold text-slate-800">{activeScenario.resultExcise.toLocaleString(undefined, {maximumFractionDigits: 0})}</td>
                                        </tr>
                                        <tr className="hover:bg-blue-50/50">
                                            <td className="px-6 py-3 font-medium text-slate-700">QQS (VAT)</td>
                                            <td className="px-6 py-3 text-center text-slate-500">{activeScenario.vatRate}%</td>
                                            <td className="px-6 py-3 text-right font-mono font-bold text-slate-800">{activeScenario.resultVat.toLocaleString(undefined, {maximumFractionDigits: 0})}</td>
                                        </tr>
                                        <tr className="hover:bg-blue-50/50">
                                            <td className="px-6 py-3 font-medium text-slate-700">Yig'im (Fee)</td>
                                            <td className="px-6 py-3 text-center text-slate-500">{activeScenario.customsFeeRate}%</td>
                                            <td className="px-6 py-3 text-right font-mono font-bold text-slate-800">{activeScenario.resultFee.toLocaleString(undefined, {maximumFractionDigits: 0})}</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                            
                            {/* CHART */}
                            <div className="bg-white rounded-[1.5rem] p-6 shadow-sm border border-slate-100 flex flex-col h-[250px]">
                                <div className="flex-1 w-full min-h-0">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={chartData}
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={40}
                                                outerRadius={60}
                                                paddingAngle={5}
                                                dataKey="value"
                                            >
                                                {chartData.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                ))}
                                            </Pie>
                                            <Tooltip formatter={(val: number) => val.toLocaleString() + ' UZS'} />
                                            <Legend verticalAlign="middle" align="right" layout="vertical"/>
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>

                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
  );
};

export default CustomsCalculator;
