
import React, { useState, useRef, useEffect } from 'react';
import { Send, Paperclip, Bot, FileText, X, Box, Settings, Calculator, Maximize2, RefreshCw, AlertTriangle, CheckCircle, Wand2, ShieldCheck, Upload, Trash2, Edit3, Grid, List, ChevronDown, ChevronUp, Mic, Container, QrCode, Wifi, WifiOff, Users, Layers, Scale, Copy, CreditCard, Truck, PackageCheck, AlertCircle } from 'lucide-react';
import { ProductItem, DeclarationData, DeclarationStatus, ChatMessage, CalculationResult, CustomsMode, AuditResult } from '../types';
import { fileToGenerativePart, extractDocumentData, analyzeProductImage, detectChatIntent, searchHsCodesSemantic, auditDeclaration, optimizeDescriptions } from '../services/geminiService';
import XmlExportButton from '../components/XmlExportButton';
import clsx from 'clsx';

// Constants
const EXCHANGE_RATES: Record<string, number> = { USD: 12850, EUR: 14100, CNY: 1780, UZS: 1 };
const BASE_CALCULATION_FEE_RATE = 0.002;

const NewDeclaration = () => {
  // --- STATE MANAGEMENT ---
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      role: 'ai',
      content: "Assalomu alaykum! Men AI Deklarantman. Invoys yoki Packing Listni yuklang, men deklaratsiyani 90% ga tayyorlab beraman.",
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [isAuditing, setIsAuditing] = useState(false);
  const [activeTab, setActiveTab] = useState<'goods' | 'payments' | 'audit' | 'container'>('goods');
  const [showPreview, setShowPreview] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(true);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  
  // Declaration Data State
  const [declaration, setDeclaration] = useState<DeclarationData>({
    id: `D-${Math.floor(Math.random()*10000)}`,
    contractNumber: '',
    invoiceDate: new Date().toISOString().split('T')[0],
    partnerName: '',
    status: DeclarationStatus.DRAFT,
    mode: CustomsMode.IM_40,
    products: [],
    totalValue: 0,
    currency: 'USD',
    validationIssues: []
  });

  const [auditResult, setAuditResult] = useState<AuditResult | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- EFFECT HOOKS ---
  useEffect(() => {
    window.addEventListener('online', () => setIsOnline(true));
    window.addEventListener('offline', () => setIsOnline(false));
    return () => {
        window.removeEventListener('online', () => setIsOnline(true));
        window.removeEventListener('offline', () => setIsOnline(false));
    }
  }, []);

  useEffect(() => {
    if (isChatOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isChatOpen]);

  // --- LOGIC: CALCULATIONS ---
  const calculateTotals = (products: ProductItem[], currency: string, mode: CustomsMode) => {
    const rate = EXCHANGE_RATES[currency] || 1;
    return products.map(p => {
       const qty = p.quantity || 1;
       const valUzs = (p.price * qty) * rate; 
       let dutyPct = 10;
       let vatPct = 12;
       let excisePct = 0;
       
       if (mode === CustomsMode.IM_70) { dutyPct = 0; vatPct = 0; excisePct = 0; }
       if (p.hsCode.startsWith('8703')) { excisePct = 15; } // Cars simulation

       const duty = valUzs * (dutyPct / 100);
       const excise = (valUzs + duty) * (excisePct / 100);
       const vat = (valUzs + duty + excise) * (vatPct / 100);
       const fee = valUzs * BASE_CALCULATION_FEE_RATE;

       const calc: CalculationResult = {
         customsDuty: duty,
         vat: vat,
         customsFee: fee,
         excise: excise,
         total: duty + vat + excise + fee,
         currency: 'UZS'
       };
       return { ...p, calculation: calc };
    });
  };

  const updateDeclaration = async (updates: Partial<DeclarationData>, aiMessage?: string) => {
    const newState = { ...declaration, ...updates };
    const productsToCalc = updates.products || newState.products;
    newState.products = calculateTotals(productsToCalc, newState.currency, newState.mode);
    newState.totalValue = newState.products.reduce((acc, p) => acc + (p.price * (p.quantity || 1)), 0);
    
    setDeclaration(newState);
    
    if (aiMessage) {
        setMessages(prev => [...prev, { id: Date.now().toString(), role: 'ai', content: aiMessage, timestamp: new Date() }]);
        setIsChatOpen(true); 
    }
  };

  // --- ACTIONS ---
  const handleDeepAudit = async () => {
      setActiveTab('audit');
      if (isAuditing) return;
      setIsAuditing(true);
      setAuditResult(null);
      try {
        const result = await auditDeclaration(declaration);
        setAuditResult(result);
      } catch (e) {
        console.error("Audit error", e);
      } finally {
        setIsAuditing(false);
      }
  };

  const handleOptimizeDescriptions = async () => {
      setIsOptimizing(true);
      setMessages(prev => [...prev, { id: Date.now().toString(), role: 'ai', content: "Tovarlar tavsifini TIF TN talablariga moslab optimallashtiryapman...", timestamp: new Date() }]);
      try {
        const optimized = await optimizeDescriptions(declaration.products);
        updateDeclaration({ products: optimized }, "Barcha tovarlar tavsifi yangilandi va standartlashtirildi.");
      } finally {
        setIsOptimizing(false);
      }
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;
    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', content: inputValue, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);

    try {
      const analysis = await detectChatIntent(userMsg.content);
      if (analysis.intent === 'ADD_PRODUCT' && analysis.productData?.name) {
         const matches = await searchHsCodesSemantic(analysis.productData.name);
         const bestMatch = matches[0];
         const newProd: ProductItem = {
            id: Date.now().toString(),
            name: analysis.productData.name,
            hsCode: bestMatch ? bestMatch.code : "",
            price: analysis.productData.price || 0,
            currency: declaration.currency,
            netto: 10, brutto: 12,
            confidenceScore: bestMatch ? bestMatch.confidence : 50,
            description: bestMatch ? bestMatch.description : "Kiritilgan tovar",
            quantity: analysis.productData.quantity || 1,
            requiredCertificates: ["Muvofiqlik sertifikati"]
         };
         updateDeclaration({
            products: [...declaration.products, newProd]
         }, `"${newProd.name}" qo'shildi. Kod: ${newProd.hsCode}`);
      } else if (analysis.intent === 'AUDIT') {
          handleDeepAudit();
      } else if (analysis.intent === 'OPTIMIZE') {
          handleOptimizeDescriptions();
      } else {
          setTimeout(() => {
            setMessages(prev => [...prev, { id: (Date.now()+1).toString(), role: 'ai', content: analysis.responseMessage || "Tushunarli.", timestamp: new Date() }]);
         }, 1000);
      }
    } catch (e) { console.error(e); } finally { setIsTyping(false); }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length) return;
    const file = e.target.files[0];
    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', content: `Fayl yuklandi: ${file.name}`, timestamp: new Date(), attachments: [{ type: 'file', url: URL.createObjectURL(file), name: file.name }] };
    setMessages(prev => [...prev, userMsg]);
    setIsTyping(true);
    try {
      const base64File = await fileToGenerativePart(file);
      const docData = await extractDocumentData(base64File.inlineData.data, base64File.inlineData.mimeType);
      updateDeclaration(docData, "Hujjat ma'lumotlari muvaffaqiyatli ajratib olindi.");
    } catch (error) { console.error(error); } finally { setIsTyping(false); }
  };

  // --- SUB-COMPONENTS ---
  const ContainerView = () => (
      <div className="bg-slate-900 rounded-[2rem] p-6 text-white h-full relative overflow-hidden flex flex-col items-center justify-center">
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#ffffff33_1px,transparent_1px)] [background-size:16px_16px]"></div>
          
          <h3 className="text-xl font-bold mb-6 z-10 flex items-center gap-2"><Container size={24} className="text-blue-400"/> 20ft Konteyner Yuklash Rejasi</h3>
          
          {/* Simulated Container 2D View */}
          <div className="w-[300px] h-[500px] border-4 border-slate-600 bg-slate-800 rounded-xl relative p-2 grid grid-cols-2 gap-1 overflow-hidden shadow-2xl">
              {/* Door Indicator */}
              <div className="absolute bottom-0 left-0 w-full h-2 bg-yellow-500/50 z-20"></div>
              
              {declaration.products.map((p, i) => {
                  // Simulate box size based on quantity
                  const boxCount = Math.min(p.quantity || 1, 10); 
                  return Array.from({length: boxCount}).map((_, idx) => (
                      <div key={`${i}-${idx}`} className="bg-indigo-600/80 border border-indigo-400/30 rounded-sm flex items-center justify-center text-[8px] font-bold text-indigo-100 hover:bg-indigo-500 transition-colors cursor-pointer" title={p.name}>
                          {p.name.substring(0,3)}
                      </div>
                  ));
              })}
              {declaration.products.length === 0 && (
                  <div className="absolute inset-0 flex items-center justify-center text-slate-600 font-bold">BO'SH (EMPTY)</div>
              )}
          </div>
          
          <div className="mt-6 flex gap-4 text-xs font-bold text-slate-400 z-10">
              <div className="flex items-center gap-2"><div className="w-3 h-3 bg-indigo-600 rounded-sm"></div> Yuk</div>
              <div className="flex items-center gap-2"><div className="w-3 h-3 bg-slate-800 border border-slate-600 rounded-sm"></div> Bo'sh joy</div>
          </div>
          
          <div className="absolute bottom-6 right-6 bg-slate-800 px-4 py-2 rounded-xl border border-slate-700">
              <p className="text-xs text-slate-400">To'lish foizi</p>
              <p className="text-lg font-bold text-emerald-400">{Math.min(declaration.products.reduce((a,b)=>a+(b.quantity||0),0) * 2, 100)}%</p>
          </div>
      </div>
  );

  return (
    <div className="flex flex-col lg:flex-row h-full gap-4 p-2 md:p-4 overflow-y-auto lg:overflow-hidden bg-[#f2f6ff]">
      
      {/* LEFT: INTELLIGENT CHAT */}
      <div className={clsx(
          "glass-card rounded-[2rem] flex flex-col shrink-0 overflow-hidden border border-white/60 shadow-xl shadow-indigo-50/50 transition-all duration-300",
          "w-full lg:w-[350px] fixed lg:relative bottom-0 left-0 right-0 z-40 lg:z-0 max-h-[80vh] lg:max-h-full",
          isChatOpen ? "h-[500px] lg:h-full" : "h-[64px] lg:h-full"
      )}>
        <div onClick={() => setIsChatOpen(!isChatOpen)} className="p-4 border-b border-slate-100 flex justify-between items-center bg-white/80 backdrop-blur-md cursor-pointer lg:cursor-default">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-lg">
              <Bot size={20} />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-sm">AI Deklarant</h3>
              <p className={clsx("text-[10px] font-bold flex items-center gap-1", isOnline ? "text-emerald-600" : "text-slate-400")}>
                 <span className={clsx("w-1.5 h-1.5 rounded-full animate-pulse", isOnline ? "bg-emerald-500" : "bg-slate-400")}></span> {isOnline ? 'Online' : 'Offline'}
              </p>
            </div>
          </div>
          <div className="lg:hidden p-2 bg-slate-100 rounded-full">{isChatOpen ? <ChevronDown size={16}/> : <ChevronUp size={16}/>}</div>
        </div>

        {isChatOpen && (
            <>
                <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-white/40">
                    {messages.map((msg) => (
                        <div key={msg.id} className={clsx("flex gap-3 max-w-[90%]", msg.role === 'user' ? "ml-auto flex-row-reverse" : "")}>
                            <div className={clsx("w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-sm", msg.role === 'ai' ? "bg-white text-indigo-600" : "bg-indigo-600 text-white")}>
                                {msg.role === 'ai' ? <Bot size={16}/> : <Users size={16}/>}
                            </div>
                            <div className={clsx("p-3 rounded-2xl text-sm shadow-sm", msg.role === 'user' ? "bg-indigo-600 text-white rounded-tr-sm" : "bg-white text-slate-700 rounded-tl-sm")}>
                                {msg.attachments && <div className="flex items-center gap-2 bg-black/10 p-2 rounded-lg mb-2"><FileText size={14}/> <span className="text-xs truncate max-w-[150px]">{msg.attachments[0].name}</span></div>}
                                {msg.content}
                            </div>
                        </div>
                    ))}
                    {isTyping && <div className="flex gap-3"><div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-indigo-600"><Bot size={16}/></div><div className="bg-white p-3 rounded-2xl shadow-sm flex gap-1"><div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce"></div><div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce delay-100"></div><div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce delay-200"></div></div></div>}
                    <div ref={messagesEndRef} />
                </div>
                <div className="p-4 bg-white/80 backdrop-blur-md border-t border-slate-100">
                    <div className="flex items-center gap-2 bg-slate-50 p-2 rounded-[1.5rem] border border-slate-200 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-100 transition-all">
                        <button onClick={() => fileInputRef.current?.click()} className="p-2 text-slate-400 hover:text-indigo-600 rounded-full transition-colors"><Paperclip size={20}/></button>
                        <input value={inputValue} onChange={(e) => setInputValue(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()} placeholder="Buyruq bering..." className="flex-1 bg-transparent border-none outline-none text-sm font-medium text-slate-700"/>
                        <button onClick={handleSendMessage} className="p-2 bg-indigo-600 text-white rounded-full shadow-lg hover:scale-105 transition-transform"><Send size={18}/></button>
                    </div>
                    <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileUpload} accept=".pdf,.jpg,.png"/>
                </div>
            </>
        )}
      </div>

      {/* RIGHT: WORKSPACE */}
      <div className="flex-1 flex flex-col min-w-0 pb-20 lg:pb-0">
          
          {/* HEADER ACTIONS */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
             <div>
                <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                   {declaration.id} <span className="bg-amber-100 text-amber-700 text-[10px] px-2 py-0.5 rounded-full uppercase">{declaration.status}</span>
                </h1>
                <p className="text-slate-500 text-sm font-medium mt-1">
                   {declaration.partnerName || "Noma'lum Hamkor"} • {declaration.contractNumber || "Shartnoma kiritilmagan"}
                </p>
             </div>
             <div className="flex gap-2 w-full md:w-auto overflow-x-auto no-scrollbar">
                <button onClick={handleDeepAudit} className="bg-indigo-50 text-indigo-600 px-4 py-2 rounded-xl font-bold text-sm hover:bg-indigo-100 transition flex items-center gap-2 whitespace-nowrap">
                   <ShieldCheck size={18}/> Risk Audit
                </button>
                <button onClick={handleOptimizeDescriptions} className="bg-purple-50 text-purple-600 px-4 py-2 rounded-xl font-bold text-sm hover:bg-purple-100 transition flex items-center gap-2 whitespace-nowrap">
                   <Wand2 size={18}/> AI Optimizatsiya
                </button>
                <XmlExportButton data={declaration} />
             </div>
          </div>

          {/* STATS */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <div className="glass-card p-4 rounded-2xl border border-white/60">
                  <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Jami Qiymat</p>
                  <p className="text-xl font-black text-slate-800">{declaration.currency} {declaration.totalValue.toLocaleString()}</p>
              </div>
              <div className="glass-card p-4 rounded-2xl border border-white/60">
                  <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Bojxona To'lovlari</p>
                  <p className="text-xl font-black text-indigo-600">
                     {(declaration.products.reduce((acc, p) => acc + (p.calculation?.total || 0), 0) / 1000000).toFixed(1)} <span className="text-xs text-indigo-400">mln UZS</span>
                  </p>
              </div>
              <div onClick={() => setActiveTab('container')} className="glass-card p-4 rounded-2xl border border-white/60 cursor-pointer hover:border-blue-300 transition">
                  <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Konteyner</p>
                  <p className="text-xl font-black text-blue-600 flex items-center gap-2"><Container size={20}/> Rejalash</p>
              </div>
              <div onClick={() => setActiveTab('audit')} className={clsx("glass-card p-4 rounded-2xl border border-white/60 cursor-pointer transition hover:border-opacity-100 border-opacity-0", auditResult?.riskLevel === 'HIGH' ? "bg-red-50 border-red-200" : "hover:border-emerald-300")}>
                  <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Xavf Darajasi</p>
                  <p className={clsx("text-lg font-black flex items-center gap-2", auditResult?.riskLevel === 'HIGH' ? "text-red-500" : "text-emerald-500")}>
                     {auditResult ? auditResult.riskLevel : 'Tekshirilmagan'}
                  </p>
              </div>
          </div>

          {/* TABS */}
          <div className="flex gap-2 mb-4 bg-white/50 p-1 rounded-xl w-max">
             {[
                 {id: 'goods', label: 'Tovarlar', icon: PackageCheck},
                 {id: 'payments', label: "To'lovlar", icon: Calculator},
                 {id: 'container', label: 'Yuklash Rejasi', icon: Container},
                 {id: 'audit', label: 'Audit', icon: ShieldCheck},
             ].map(t => (
                 <button key={t.id} onClick={() => setActiveTab(t.id as any)} className={clsx("px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2", activeTab === t.id ? "bg-white shadow text-indigo-600" : "text-slate-500 hover:bg-white/50")}>
                     <t.icon size={16}/> {t.label}
                 </button>
             ))}
          </div>

          {/* TAB CONTENT AREA */}
          <div className="flex-1 overflow-y-auto custom-scrollbar bg-white/40 rounded-[2rem] border border-white/60 shadow-lg p-6 relative min-h-[400px]">
              
              {/* GOODS GRID */}
              {activeTab === 'goods' && (
                  <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4">
                      {declaration.products.length === 0 ? (
                          <div className="text-center py-20 opacity-50">
                              <Box size={48} className="mx-auto mb-4 text-slate-300"/>
                              <p className="font-bold text-slate-400">Hozircha bo'sh</p>
                              <p className="text-sm">Invoys yuklang yoki chatdan foydalaning</p>
                          </div>
                      ) : (
                          <div className="grid grid-cols-1 gap-3">
                              {declaration.products.map((prod, idx) => (
                                  <div key={prod.id} className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 hover:border-indigo-200 transition-all flex flex-col md:flex-row gap-4 items-start md:items-center">
                                      <div className="w-8 h-8 bg-slate-50 rounded-lg flex items-center justify-center font-bold text-xs text-slate-500 shrink-0">{idx + 1}</div>
                                      <div className="flex-1 min-w-0">
                                          <div className="flex items-center gap-2 mb-1">
                                              <h4 className="font-bold text-slate-800 text-sm truncate">{prod.name}</h4>
                                              {prod.confidenceScore && prod.confidenceScore < 70 && <AlertTriangle size={14} className="text-amber-500" title="AI ishonchi past"/>}
                                          </div>
                                          <p className="text-xs text-slate-500 line-clamp-1">{prod.description}</p>
                                      </div>
                                      <div className="flex items-center gap-2 flex-wrap">
                                          <div className="bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-lg text-xs font-mono font-bold border border-indigo-100 flex flex-col items-center min-w-[80px]">
                                              <span className="text-[9px] text-indigo-300 uppercase">TIF TN</span>
                                              {prod.hsCode}
                                          </div>
                                          <div className="bg-slate-50 text-slate-600 px-3 py-1.5 rounded-lg text-xs font-bold border border-slate-200 flex flex-col items-center min-w-[70px]">
                                              <span className="text-[9px] text-slate-400 uppercase">Miqdor</span>
                                              {prod.quantity} {prod.unit}
                                          </div>
                                          <div className="bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-lg text-xs font-bold border border-emerald-100 flex flex-col items-center min-w-[80px]">
                                              <span className="text-[9px] text-emerald-300 uppercase">Narx</span>
                                              {prod.price} {prod.currency}
                                          </div>
                                      </div>
                                      <div className="flex gap-1">
                                          <button className="p-2 hover:bg-slate-50 rounded-lg text-slate-400 hover:text-blue-600"><Edit3 size={16}/></button>
                                          <button 
                                            onClick={() => {
                                                const newProds = declaration.products.filter(p => p.id !== prod.id);
                                                updateDeclaration({products: newProds});
                                            }}
                                            className="p-2 hover:bg-red-50 rounded-lg text-slate-400 hover:text-red-600"
                                          ><Trash2 size={16}/></button>
                                      </div>
                                  </div>
                              ))}
                          </div>
                      )}
                  </div>
              )}

              {/* PAYMENTS */}
              {activeTab === 'payments' && (
                  <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                           <div className="bg-white p-6 rounded-[2rem] border border-slate-100">
                               <h4 className="font-bold text-slate-800 mb-4 flex items-center gap-2"><Calculator size={20} className="text-indigo-500"/> Hisoblangan To'lovlar</h4>
                               <div className="space-y-3">
                                   <div className="flex justify-between p-3 bg-slate-50 rounded-xl">
                                       <span className="text-sm font-medium text-slate-600">Boj (Duty)</span>
                                       <span className="font-bold text-slate-800">{declaration.products.reduce((a,p)=>a+(p.calculation?.customsDuty||0),0).toLocaleString()} UZS</span>
                                   </div>
                                   <div className="flex justify-between p-3 bg-slate-50 rounded-xl">
                                       <span className="text-sm font-medium text-slate-600">QQS (VAT)</span>
                                       <span className="font-bold text-slate-800">{declaration.products.reduce((a,p)=>a+(p.calculation?.vat||0),0).toLocaleString()} UZS</span>
                                   </div>
                                   <div className="flex justify-between p-3 bg-slate-50 rounded-xl">
                                       <span className="text-sm font-medium text-slate-600">Yig'im (Fee)</span>
                                       <span className="font-bold text-slate-800">{declaration.products.reduce((a,p)=>a+(p.calculation?.customsFee||0),0).toLocaleString()} UZS</span>
                                   </div>
                                   <div className="border-t border-slate-200 pt-3 flex justify-between">
                                       <span className="font-black text-slate-800">JAMI</span>
                                       <span className="font-black text-indigo-600 text-lg">{declaration.products.reduce((a,p)=>a+(p.calculation?.total||0),0).toLocaleString()} UZS</span>
                                   </div>
                               </div>
                           </div>
                           
                           <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white p-6 rounded-[2rem] flex flex-col items-center justify-center text-center">
                               <CreditCard size={48} className="mb-4 text-emerald-400"/>
                               <h4 className="font-bold text-xl mb-2">To'lovga Tayyormisiz?</h4>
                               <p className="text-slate-400 text-sm mb-6">Barcha hisob-kitoblar tekshirildi. Payme yoki Click orqali to'lang.</p>
                               <button className="bg-emerald-500 text-white px-8 py-3 rounded-xl font-bold hover:bg-emerald-400 transition shadow-lg shadow-emerald-500/30">
                                   To'lov Qilish
                               </button>
                           </div>
                       </div>
                  </div>
              )}

              {/* CONTAINER PLAN */}
              {activeTab === 'container' && (
                  <div className="h-full animate-in fade-in zoom-in-95">
                      <ContainerView />
                  </div>
              )}

              {/* AUDIT */}
              {activeTab === 'audit' && (
                  <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                      {!auditResult && !isAuditing && (
                         <div className="text-center py-20">
                            <ShieldCheck size={64} className="mx-auto text-indigo-200 mb-4"/>
                            <h3 className="text-xl font-bold text-slate-700 mb-2">AI Chuqur Audit</h3>
                            <button onClick={handleDeepAudit} className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold shadow-lg hover:bg-indigo-700 transition mt-4">Auditni Boshlash</button>
                         </div>
                      )}
                      {isAuditing && <div className="text-center py-20"><div className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto mb-4"></div><p className="text-slate-500 font-bold animate-pulse">AI Tekshirmoqda...</p></div>}
                      
                      {auditResult && (
                         <div className="space-y-6">
                            <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 flex items-center justify-between">
                               <div>
                                  <p className="text-xs font-bold text-slate-400 uppercase mb-1">Xavfsizlik Reytingi</p>
                                  <div className="flex items-center gap-3">
                                     <span className="text-4xl font-black text-slate-800">{auditResult.score}/100</span>
                                     <span className={clsx("px-3 py-1 rounded-full text-xs font-bold uppercase", auditResult.riskLevel === 'LOW' ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700")}>{auditResult.riskLevel} Risk</span>
                                  </div>
                               </div>
                               <div className="w-16 h-16 rounded-full border-4 border-slate-100 flex items-center justify-center"><ShieldCheck size={32} className={clsx(auditResult.riskLevel === 'LOW' ? "text-emerald-500" : "text-red-500")}/></div>
                            </div>
                            <div className="bg-indigo-50 p-6 rounded-[2rem] border border-indigo-100">
                               <h4 className="font-bold text-indigo-900 mb-2 flex items-center gap-2"><Bot size={18}/> AI Xulosasi</h4>
                               <p className="text-indigo-800 text-sm leading-relaxed">{auditResult.summary}</p>
                            </div>
                            <div className="space-y-3">
                               {auditResult.issues.map((issue, idx) => (
                                  <div key={idx} className="bg-white p-4 rounded-xl border border-slate-100 flex gap-4">
                                     <div className={clsx("shrink-0 w-10 h-10 rounded-lg flex items-center justify-center", issue.type === 'ERROR' ? "bg-red-50 text-red-500" : "bg-amber-50 text-amber-500")}><AlertTriangle size={20}/></div>
                                     <div>
                                        <p className="text-slate-700 font-bold text-sm">{issue.message}</p>
                                        {issue.suggestion && <p className="text-slate-500 text-xs mt-1 flex items-center gap-1"><Wand2 size={12}/> {issue.suggestion}</p>}
                                     </div>
                                  </div>
                               ))}
                            </div>
                         </div>
                      )}
                  </div>
              )}

          </div>
      </div>
    </div>
  );
};

export default NewDeclaration;
