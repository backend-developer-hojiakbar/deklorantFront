
import React, { useState, useEffect } from 'react';
import { Search, BrainCircuit, ArrowRight, BookOpen, AlertTriangle, ShieldCheck, Calculator, Sparkles, FolderTree, FileWarning, HelpCircle, Check, X, ChevronRight, Globe, Layers, Languages, Link as LinkIcon, Key, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { HsCodePrediction, DecisionTreeQuestion, HsCodePassport } from '../types';
import { searchHsCodesSemantic, generateDecisionTreeQuestions, getHsCodeDetails } from '../services/geminiService';
import { storeHsCodeSearch, storeHsCodePassport } from '../services/apiService';
import clsx from 'clsx';

const SmartClassification = () => {
  const navigate = useNavigate();
  
  // State
  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [results, setResults] = useState<HsCodePrediction[]>([]);
  const [mode, setMode] = useState<'SEARCH' | 'WIZARD'>('SEARCH');
  const [lang, setLang] = useState<'UZ' | 'RU'>('UZ');
  const [hasKey, setHasKey] = useState(false);

  // Selected Code & Details
  const [selectedCode, setSelectedCode] = useState<string | null>(null);
  const [passportData, setPassportData] = useState<HsCodePassport | null>(null);
  const [isLoadingPassport, setIsLoadingPassport] = useState(false);

  // Wizard State
  const [wizardQuestions, setWizardQuestions] = useState<DecisionTreeQuestion[]>([]);
  const [wizardStep, setWizardStep] = useState(0);
  const [wizardAnswers, setWizardAnswers] = useState<string[]>([]);
  const [isLoadingWizard, setIsLoadingWizard] = useState(false);

  useEffect(() => {
    const checkKey = async () => {
      // Type assertion for window.aistudio
      const aistudio = (window as any).aistudio;
      if (aistudio && typeof aistudio.hasSelectedApiKey === 'function') {
        const selected = await aistudio.hasSelectedApiKey();
        setHasKey(selected);
      } else {
        // Default to false if aistudio is not available
        setHasKey(false);
      }
    };
    checkKey();
  }, []);

  const handleSelectKey = async () => {
    // Type assertion for window.aistudio
    const aistudio = (window as any).aistudio;
    if (aistudio && typeof aistudio.openSelectKey === 'function') {
      await aistudio.openSelectKey();
    }
    setHasKey(true); // Assume success per instructions
  };

  const handleSearch = async (overrideQuery?: string) => {
    if (!hasKey) {
        handleSelectKey();
        return;
    }
    const q = overrideQuery || query;
    if (!q.trim()) return;
    
    setIsSearching(true);
    setSelectedCode(null);
    setPassportData(null);
    setMode('SEARCH');
    
    try {
      // Use backend API instead of direct Gemini call
      const response = await fetch(`http://127.0.0.1:8000/api/search-hs-codes/?q=${encodeURIComponent(q)}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error('Search failed');
      }
      
      const preds = await response.json();
      setResults(preds);
      
      // Store the search in the database
      try {
        await storeHsCodeSearch(q, preds.length);
      } catch (error) {
        console.error('Error storing HS code search:', error);
      }
    } catch (error) {
      console.error('Search error:', error);
      // Fallback to Gemini if backend fails
      const preds = await searchHsCodesSemantic(q);
      setResults(preds);
      
      try {
        await storeHsCodeSearch(q, preds.length);
      } catch (storeError) {
        console.error('Error storing HS code search:', storeError);
      }
    }
    
    setIsSearching(false);
  };

  const handleSelectCode = async (code: string) => {
    setSelectedCode(code);
    setIsLoadingPassport(true);
    const details = await getHsCodeDetails(code);
    setPassportData(details);
    
    // Store the HS code passport in the database
    try {
      await storeHsCodePassport({
        code: details.code,
        description: details.description,
        description_ru: details.descriptionRu,
        duty_rate: details.dutyRate,
        vat_rate: details.vatRate,
        excise_rate: details.exciseRate,
        required_certs: details.requiredCerts,
        sources: details.sources,
      });
    } catch (error) {
      console.error('Error storing HS code passport:', error);
    }
    
    setIsLoadingPassport(false);
  };

  const handleStartWizard = async () => {
    if (!query) return;
    setMode('WIZARD');
    setIsLoadingWizard(true);
    const questions = await generateDecisionTreeQuestions(query);
    setWizardQuestions(questions);
    setWizardStep(0);
    setWizardAnswers([]);
    setIsLoadingWizard(false);
  };

  const handleWizardAnswer = (answer: string) => {
    const newAnswers = [...wizardAnswers, answer];
    setWizardAnswers(newAnswers);
    if (wizardStep < wizardQuestions.length - 1) {
      setWizardStep(prev => prev + 1);
    } else {
      const refinedQuery = `${query} ${newAnswers.join(' ')}`;
      setQuery(refinedQuery);
      handleSearch(refinedQuery);
    }
  };

  const handleCalculate = () => {
    if (selectedCode && passportData) {
        const description = lang === 'UZ' ? passportData.description : (passportData.descriptionRu || passportData.description);
        navigate(`/customs-calculator?code=${selectedCode.replace(/\s/g, '')}&name=${encodeURIComponent(description)}`);
    }
  };

  return (
    <div className="p-4 lg:p-6 h-full flex flex-col max-w-full mx-auto overflow-y-auto lg:overflow-hidden bg-[#f2f6ff]">
      


      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 shrink-0">
          <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-white rounded-[1rem] shadow-lg shadow-blue-100 flex items-center justify-center text-blue-600">
                <BrainCircuit size={24} />
              </div>
              <div>
                <h2 className="text-xl md:text-2xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
                    Smart Klassifikator
                </h2>
              </div>
          </div>

          <div className="flex bg-white/60 p-1 rounded-xl border border-white shadow-sm w-full md:w-auto">
                <button onClick={() => setLang('UZ')} className={clsx("flex-1 md:flex-none px-4 py-2 rounded-lg text-xs font-bold transition-all", lang === 'UZ' ? "bg-white shadow text-blue-600" : "text-slate-500")}>TIF TN (UZ)</button>
                <button onClick={() => setLang('RU')} className={clsx("flex-1 md:flex-none px-4 py-2 rounded-lg text-xs font-bold transition-all", lang === 'RU' ? "bg-white shadow text-blue-600" : "text-slate-500")}>ТН ВЭД (RU)</button>
            </div>
      </div>

      {/* MAIN SEARCH BAR */}
      <div className="w-full max-w-3xl mx-auto mb-6 shrink-0 relative z-20">
            <div className="glass-card p-2 rounded-[1.5rem] flex items-center shadow-xl shadow-blue-500/10 border-blue-100/50">
               <div className="pl-4 text-slate-400"><Search size={20}/></div>
               <input 
                  type="text" 
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  className="flex-1 px-4 py-3 bg-transparent text-slate-800 font-medium outline-none placeholder:text-slate-400 text-sm md:text-base"
                  placeholder="Mahsulot nomi, markasi yoki xususiyatlarini yozing..."
               />
               <div className="flex items-center gap-2 pr-2">
                   <button onClick={() => handleSearch()} disabled={isSearching} className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-indigo-700 transition flex items-center gap-2">
                        {isSearching ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"/> : <Globe size={20}/>}
                        <span className="hidden md:inline">{isSearching ? 'Qidirilmoqda...' : 'Qidiruv'}</span>
                   </button>
               </div>
            </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 flex-1 min-h-0">
        
        {/* LEFT PANEL: Results */}
        <div className="w-full lg:w-[420px] flex flex-col gap-4 shrink-0 overflow-y-auto custom-scrollbar pb-20 lg:pb-0">
            {results.map((res, idx) => (
                <div 
                    key={idx}
                    onClick={() => handleSelectCode(res.code)}
                    className={clsx(
                        "p-5 rounded-[1.5rem] border cursor-pointer transition-all duration-300 group bg-white",
                        selectedCode === res.code ? "border-indigo-500 ring-1 ring-indigo-500 shadow-xl" : "border-slate-100 hover:border-indigo-300 shadow-sm"
                    )}
                >
                    <div className="flex justify-between items-start mb-2">
                        <span className="font-mono text-xl font-bold text-slate-800 tracking-tight group-hover:text-indigo-600">{res.code}</span>
                        <span className="text-[10px] font-bold px-2 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100">{res.confidence}%</span>
                    </div>
                    <p className="text-sm text-slate-600 font-medium leading-relaxed mb-3">{lang === 'UZ' ? res.description : res.descriptionRu}</p>
                    
                    {/* Sources Badge */}
                    {res.sources && res.sources.length > 0 && (
                        <div className="flex items-center gap-1.5 text-[10px] font-bold text-indigo-500 bg-indigo-50 px-2 py-1 rounded-lg w-fit">
                            <Globe size={10}/> {res.sources.length} ta natija
                        </div>
                    )}
                </div>
            ))}
        </div>

        {/* RIGHT PANEL: PASSPORT */}
        <div className="flex-1 glass-card rounded-[2rem] overflow-hidden flex flex-col relative border border-white/60 shadow-2xl min-h-[500px] mb-20 lg:mb-0">
            {isLoadingPassport ? (
                <div className="flex-1 flex flex-col items-center justify-center">
                    <div className="w-16 h-16 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin mb-6"></div>
                    <p className="text-slate-400 font-bold text-sm animate-pulse">Ma'lumotlar olinmoqda...</p>
                </div>
            ) : selectedCode && passportData ? (
                <div className="flex flex-col h-full bg-white/50 backdrop-blur-sm animate-in fade-in zoom-in-95">
                    {/* Header */}
                    <div className="p-8 border-b border-slate-100 bg-white/80 shrink-0">
                        <div className="flex justify-between items-start gap-4 mb-4">
                             <h1 className="text-5xl font-mono font-black text-slate-800 tracking-tighter">{passportData.code}</h1>
                             <button onClick={handleCalculate} className="flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-xl font-bold shadow-lg hover:bg-emerald-700 transition"><Calculator size={18}/> Hisoblash</button>
                        </div>
                        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                             <h3 className="text-xs font-bold text-slate-400 uppercase mb-2">Rasmiy Tavsif</h3>
                             <p className="text-slate-800 text-base font-medium">{lang === 'UZ' ? passportData.description : passportData.descriptionRu}</p>
                        </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">
                        {/* Tariff Grid */}
                        <div className="grid grid-cols-3 gap-4">
                            {[
                                { l: 'Boj (Duty)', v: passportData.dutyRate, c: 'text-blue-600', bg: 'bg-blue-50' },
                                { l: 'QQS (VAT)', v: passportData.vatRate, c: 'text-indigo-600', bg: 'bg-indigo-50' },
                                { l: 'Aksiz (Excise)', v: passportData.exciseRate, c: 'text-pink-600', bg: 'bg-pink-50' }
                            ].map((item, i) => (
                                <div key={i} className={`p-6 rounded-[1.5rem] ${item.bg} border border-transparent`}>
                                    <span className="text-slate-500 text-[10px] font-bold uppercase tracking-wider block mb-1">{item.l}</span>
                                    <span className={`text-4xl font-black ${item.c}`}>{item.v}%</span>
                                </div>
                            ))}
                        </div>

                        {/* Grounding Sources Panel */}
                        {passportData.sources && passportData.sources.length > 0 && (
                            <div className="bg-indigo-900 text-white p-6 rounded-[2rem] shadow-xl relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-8 opacity-10"><Globe size={120}/></div>
                                <div className="relative z-10">
                                    <h4 className="font-bold text-indigo-200 text-xs uppercase tracking-widest mb-4 flex items-center gap-2">
                                        <LinkIcon size={14}/> Ma'lumot Manbalari
                                    </h4>
                                    <div className="space-y-3">
                                        {passportData.sources.map((src, i) => (
                                            <a 
                                                key={i} 
                                                href={src.uri} 
                                                target="_blank" 
                                                rel="noopener noreferrer"
                                                className="flex items-center justify-between p-3 bg-white/10 hover:bg-white/20 rounded-xl border border-white/10 transition-colors group"
                                            >
                                                <span className="text-sm font-bold truncate max-w-[300px]">{src.title}</span>
                                                <ExternalLink size={16} className="text-indigo-300 group-hover:text-white transition-colors"/>
                                            </a>
                                        ))}
                                    </div>
                                    <p className="mt-4 text-[10px] text-indigo-300 font-medium">
                                        Tizim ma'lumotlarni tahlil qilib, eng oxirgi stavka va qoidalarni taqdim etdi.
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* Requirements */}
                        <div className="grid grid-cols-2 gap-6">
                            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                                <h4 className="font-bold text-slate-800 text-sm mb-4 flex items-center gap-2"><ShieldCheck size={18} className="text-indigo-500"/> Kerakli hujjatlar</h4>
                                <div className="space-y-2">
                                    {passportData.requiredCerts?.map((cert, i) => (
                                        <div key={i} className="flex items-center gap-2 text-xs font-bold text-slate-600 bg-slate-50 p-3 rounded-xl">
                                            <Check size={14} className="text-emerald-500"/> {cert}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-slate-300">
                    <BookOpen size={80} className="mb-6 opacity-20"/>
                    <p className="font-bold">Batafsil ma'lumot uchun kodni tanlang</p>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default SmartClassification;
