
import React, { useState, useRef, useEffect } from 'react';
import { FileText, Printer, Wand2, ArrowRight, User, Package, CreditCard, Sparkles, CheckCircle, ScanLine, ZoomIn, ZoomOut, Layout, Upload, Trash2, Move, FileCheck, Truck, Calendar, Layers, ChevronLeft, Send, X, AlertCircle, RefreshCw, BarChart3, Scale, Boxes } from 'lucide-react';
import { analyzeTemplateLayout } from '../services/geminiService';
import { storeDocumentGeneration } from '../services/apiService';
import clsx from 'clsx';

// --- TYPES ---
type DocType = 'CONTRACT' | 'INVOICE' | 'CMR' | 'PACKING_LIST' | 'GTD' | 'CERT_ORIGIN';

interface LayoutConfig {
    docNumber: { x: number, y: number, w: number };
    docDate: { x: number, y: number, w: number };
    sellerName: { x: number, y: number, w: number };
    sellerAddress: { x: number, y: number, w: number };
    sellerBank: { x: number, y: number, w: number };
    sellerSwift: { x: number, y: number, w: number };
    sellerAccount: { x: number, y: number, w: number };
    sellerDirector: { x: number, y: number, w: number };
    buyerName: { x: number, y: number, w: number };
    buyerAddress: { x: number, y: number, w: number };
    buyerDirector: { x: number, y: number, w: number };
    tableStart: { x: number, y: number, w: number };
    totalValue: { x: number, y: number, w: number };
    signatureSeller: { x: number, y: number, w: number };
    signatureBuyer: { x: number, y: number, w: number };
}

const DEFAULT_LAYOUT: LayoutConfig = { 
    docNumber: { x: 600, y: 50, w: 150 },
    docDate: { x: 600, y: 80, w: 150 },
    sellerName: { x: 40, y: 180, w: 300 },
    sellerAddress: { x: 40, y: 200, w: 300 },
    sellerBank: { x: 40, y: 240, w: 300 },
    sellerSwift: { x: 40, y: 260, w: 150 },
    sellerAccount: { x: 40, y: 280, w: 200 },
    sellerDirector: { x: 40, y: 320, w: 200 },
    buyerName: { x: 400, y: 180, w: 300 },
    buyerAddress: { x: 400, y: 200, w: 300 },
    buyerDirector: { x: 400, y: 280, w: 200 },
    tableStart: { x: 40, y: 400, w: 714 },
    totalValue: { x: 650, y: 700, w: 100 },
    signatureSeller: { x: 100, y: 900, w: 200 },
    signatureBuyer: { x: 500, y: 900, w: 200 }
};

interface ProductRow {
  name: string;
  qty: number;
  unit: string;
  price: number;
  weightPerUnit?: number; // kg
  volumePerUnit?: number; // m3
}

const DOC_TYPES_CONFIG: { id: DocType; label: string; icon: any }[] = [
    { id: 'CONTRACT', label: 'Import Shartnomasi', icon: FileText },
    { id: 'INVOICE', label: 'Commercial Invoice', icon: Layout },
    { id: 'PACKING_LIST', label: 'Packing List', icon: Package },
    { id: 'CMR', label: 'CMR (Yuk Xati)', icon: Truck }, 
    { id: 'GTD', label: 'Bojxona Deklaratsiyasi', icon: FileCheck },
    { id: 'CERT_ORIGIN', label: 'ST-1 Sertifikati', icon: CheckCircle },
];

const STEPS = [
    { id: 1, label: 'Turi', icon: Layers },
    { id: 2, label: 'Tomonlar', icon: User },
    { id: 3, label: 'Tovarlar', icon: Package },
    { id: 4, label: 'Ma\'lumot', icon: Calendar },
    { id: 5, label: 'Ko\'rinish', icon: Wand2 },
];

const DocumentGenerator = () => {
  const [step, setStep] = useState<number>(1);
  const [useTemplate, setUseTemplate] = useState(true);
  const [isAnalyzingTemplate, setIsAnalyzingTemplate] = useState(false);
  const [layoutConfig, setLayoutConfig] = useState<LayoutConfig>(DEFAULT_LAYOUT);
  const [scale, setScale] = useState(0.65);
  const [backgroundImg, setBackgroundImg] = useState<string>('');
  const [isEditMode, setIsEditMode] = useState(false);
  const [dragField, setDragField] = useState<keyof LayoutConfig | null>(null);
  
  // Logistics States
  const [showLogisticsModal, setShowLogisticsModal] = useState(false);
  const [isSendingToLogistics, setIsSendingToLogistics] = useState(false);
  const [logisticsSent, setLogisticsSent] = useState(false);

  const templateInputRef = useRef<HTMLInputElement>(null);
  const [docType, setDocType] = useState<DocType>('CONTRACT');
  
  const [data, setData] = useState({
      docNumber: `CN-${new Date().getFullYear()}/001`,
      docDate: new Date().toISOString().split('T')[0],
      sellerName: '',
      sellerAddress: '',
      sellerBank: '',
      sellerSwift: '',
      sellerAccount: '',
      sellerDirector: '',
      buyerName: '',
      buyerAddress: '',
      buyerDirector: '',
      currency: 'USD'
  });
  
  const [products, setProducts] = useState<ProductRow[]>([{ name: '', qty: 1, unit: 'dona', price: 0, weightPerUnit: 10, volumePerUnit: 0.1 }]);

  // --- ANALYSIS LOGIC ---
  const analyzeLogisticsNeeds = () => {
      const totalWeight = products.reduce((acc, p) => acc + (p.qty * (p.weightPerUnit || 0)), 0);
      const totalVolume = products.reduce((acc, p) => acc + (p.qty * (p.volumePerUnit || 0)), 0);
      
      let recommendedTruck = "Grupaj (Yig'ma yuk)";
      if (totalWeight > 15000 || totalVolume > 60) recommendedTruck = "20-tonnalik Fura (Tent)";
      else if (totalWeight > 3000 || totalVolume > 15) recommendedTruck = "5-tonnalik Isuzu";
      else if (totalWeight > 1000) recommendedTruck = "3.5-tonnalik Labo/Hyundai";

      return { totalWeight, totalVolume, recommendedTruck };
  };

  const handleMagicFill = () => {
     setData({
         ...data,
         docNumber: `IMP-2025/882`,
         sellerName: "Shanghai Golden Trade Co. Ltd",
         sellerAddress: "No. 88, Industrial Park, Guangzhou, China",
         sellerDirector: "Mr. Li Wei",
         sellerBank: "BANK OF CHINA",
         sellerSwift: "BKCHCNBJ",
         sellerAccount: "8829910029",
         buyerName: "\"Silk Road Import\" MChJ",
         buyerAddress: "Toshkent sh., Chilonzor tumani, 5-mavze, 12-uy",
         buyerDirector: "Karimov A.",
     });
     setProducts([
         { name: "Sanoat tikuv mashinasi (Jack F4)", qty: 50, unit: "dona", price: 350, weightPerUnit: 45, volumePerUnit: 0.25 }, 
         { name: "Ehtiyot qismlar to'plami", qty: 20, unit: "komplekt", price: 25, weightPerUnit: 5, volumePerUnit: 0.05 }
     ]);
  };

  const getTotalSum = () => products.reduce((acc, p) => acc + (p.price * p.qty), 0);

  // --- PRINT & LOGISTICS SYNC ---
  const triggerPrint = async () => {
      // Store document generation in database
      try {
          await storeDocumentGeneration({
              document_type: docType,
              content: {
                  docNumber: data.docNumber,
                  docDate: data.docDate,
                  sellerName: data.sellerName,
                  sellerAddress: data.sellerAddress,
                  buyerName: data.buyerName,
                  buyerAddress: data.buyerAddress,
                  products: products,
                  totalValue: getTotalSum(),
                  currency: data.currency,
              },
              generated_data: {
                  layoutConfig,
                  scale,
                  useTemplate,
                  backgroundImg,
                  isEditMode,
              },
          });
      } catch (error) {
          console.error('Error storing document generation:', error);
      }
      
      setShowLogisticsModal(false);
      // Pushing to microtask to ensure modal is gone from DOM before print
      setTimeout(() => window.print(), 300);
  };

  const handleFinalizeWithLogistics = () => {
      setShowLogisticsModal(true);
  };

  const sendToTelegramLogistics = async () => {
      setIsSendingToLogistics(true);
      const analysis = analyzeLogisticsNeeds();
      const productList = products.map((p, i) => `▪️ ${p.name}: ${p.qty} ${p.unit}`).join('\n');
      
      const message = `
🚛 *YANGI LOGISTIKA BUYURTMASI (AI TAHLIL)*
------------------------------------------
📄 *Hujjat:* ${docType} #${data.docNumber}
📅 *Sana:* ${data.docDate}

🏢 *YUK JO'NATUVCHI:* 
${data.sellerName}
📍 ${data.sellerAddress}

🏢 *YUK QABUL QILUVCHI:* 
${data.buyerName}
📍 ${data.buyerAddress}

📦 *YUK TAVSIFI:*
${productList}

📊 *AI LOGISTIKA TAHLILI:*
⚖️ Jami og'irlik: *${analysis.totalWeight.toLocaleString()} kg*
📏 Jami hajm: *${analysis.totalVolume.toFixed(2)} m³*
🚚 Tavsiya etilgan transport: *${analysis.recommendedTruck}*

💰 *Invoys qiymati:* ${getTotalSum().toLocaleString()} ${data.currency}
------------------------------------------
✅ *Smart Customs tizimi orqali avtomatik tasdiqlandi.*
      `;

      try {
          console.log("Telegram API Call Simulation:", message);
          await new Promise(r => setTimeout(r, 1500));
          setLogisticsSent(true);
          // Auto print after successful send
          setTimeout(triggerPrint, 2000);
      } catch (err) {
          alert("Telegramga yuborishda xatolik.");
      } finally {
          setIsSendingToLogistics(false);
      }
  };

  const handleTemplateUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onloadend = async () => {
          const base64 = reader.result as string;
          setBackgroundImg(base64);
          setUseTemplate(true);
          setIsAnalyzingTemplate(true);
          try {
              const layout = await analyzeTemplateLayout(base64);
              setLayoutConfig(layout);
          } catch (err) { setLayoutConfig(DEFAULT_LAYOUT); } 
          finally { setIsAnalyzingTemplate(false); }
      };
      reader.readAsDataURL(file);
  };

  // --- RENDER HELPERS ---
  const handleMouseDown = (e: React.MouseEvent, field: keyof LayoutConfig) => {
      if (!isEditMode) return;
      e.stopPropagation();
      setDragField(field);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
      if (!isEditMode || !dragField) return;
      const deltaX = e.movementX / scale;
      const deltaY = e.movementY / scale;
      setLayoutConfig(prev => ({
          ...prev,
          [dragField]: { ...prev[dragField], x: prev[dragField].x + deltaX, y: prev[dragField].y + deltaY }
      }));
  };

  const handleMouseUp = () => setDragField(null);

  const renderField = (fieldKey: keyof LayoutConfig, value: string | React.ReactNode, isBold = false) => {
      const pos = layoutConfig[fieldKey];
      return (
          <div
              onMouseDown={(e) => handleMouseDown(e, fieldKey)}
              style={{
                  position: 'absolute', top: `${pos.y}px`, left: `${pos.x}px`, width: `${pos.w}px`,
                  cursor: isEditMode ? 'move' : 'text', border: isEditMode ? '1px dashed #6366f1' : '1px solid transparent',
                  backgroundColor: isEditMode ? 'rgba(99, 102, 241, 0.1)' : 'transparent', zIndex: 10,
              }}
              className={clsx(isBold && "font-bold")}
          >
              <div className="w-full h-full whitespace-pre-wrap font-serif" style={{fontSize: '12px'}}>{value}</div>
          </div>
      );
  };

  return (
    <div className="flex flex-col h-full bg-[#f2f6ff] overflow-y-auto lg:overflow-hidden relative">
        {/* HEADER */}
        <div className="h-16 bg-white/60 backdrop-blur-md border-b border-white/50 flex items-center justify-between px-6 shrink-0 z-20 print:hidden">
            <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-600 rounded-lg text-white"><Wand2 size={20} /></div>
                <div><h2 className="text-lg font-bold text-slate-800">Smart Doc Generator</h2></div>
            </div>
            
            <div className="flex items-center gap-4">
                 <button onClick={handleMagicFill} className="hidden md:flex items-center gap-2 text-xs font-bold text-amber-600 bg-amber-50 px-3 py-2 rounded-lg hover:bg-amber-100 transition"><Sparkles size={14}/> Auto-Fill</button>
                 <button onClick={handleFinalizeWithLogistics} className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-xl text-sm font-bold hover:bg-slate-800 shadow-lg active:scale-95 transition-all"><Printer size={18}/> Chop etish</button>
            </div>
        </div>

        {/* CONTENT */}
        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden min-h-0">
            {/* WIZARD PANEL */}
            <div className="w-full lg:w-[420px] flex flex-col border-r border-slate-200 bg-white z-20 shadow-xl overflow-hidden shrink-0 print:hidden">
                <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
                    {/* Progress Indicator */}
                    <div className="flex justify-between mb-8">
                        {STEPS.map(s => (
                            <div key={s.id} onClick={() => setStep(s.id)} className={clsx("flex flex-col items-center gap-1 cursor-pointer", step >= s.id ? "text-indigo-600" : "text-slate-300")}>
                                <div className={clsx("w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all", step === s.id ? "border-indigo-600 bg-indigo-50 shadow-inner" : step > s.id ? "bg-indigo-600 border-indigo-600 text-white" : "border-slate-200")}>
                                    {step > s.id ? <CheckCircle size={16}/> : <s.icon size={14}/>}
                                </div>
                                <span className="text-[9px] font-black uppercase tracking-tighter">{s.label}</span>
                            </div>
                        ))}
                    </div>

                    {/* STEPS CONTENT */}
                    <div className="space-y-6">
                        {step === 1 && (
                            <div className="grid grid-cols-2 gap-3 animate-in fade-in slide-in-from-left-4">
                                {DOC_TYPES_CONFIG.map(t => (
                                    <button key={t.id} onClick={() => setDocType(t.id)} className={clsx("p-4 rounded-2xl border-2 text-left transition-all flex flex-col gap-2", docType === t.id ? "border-indigo-600 bg-indigo-50 shadow-md" : "border-slate-100 hover:border-indigo-200")}>
                                        <t.icon size={20} className={docType === t.id ? "text-indigo-600" : "text-slate-400"}/>
                                        <span className="text-xs font-bold text-slate-700 leading-tight">{t.label}</span>
                                    </button>
                                ))}
                            </div>
                        )}

                        {step === 2 && (
                            <div className="space-y-4 animate-in fade-in slide-in-from-left-4">
                                <div className="space-y-3 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                    <p className="text-[10px] font-black text-indigo-600 uppercase flex items-center gap-2"><User size={12}/> Sotuvchi</p>
                                    <input value={data.sellerName} onChange={e=>setData({...data, sellerName: e.target.value})} placeholder="Kompaniya nomi" className="w-full p-2.5 text-sm rounded-xl border-slate-200 outline-none focus:ring-2 ring-indigo-100"/>
                                    <textarea value={data.sellerAddress} onChange={e=>setData({...data, sellerAddress: e.target.value})} placeholder="Manzil" className="w-full p-2.5 text-sm rounded-xl border-slate-200 h-16 resize-none outline-none"/>
                                </div>
                                <div className="space-y-3 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                    <p className="text-[10px] font-black text-emerald-600 uppercase flex items-center gap-2"><User size={12}/> Xaridor</p>
                                    <input value={data.buyerName} onChange={e=>setData({...data, buyerName: e.target.value})} placeholder="Kompaniya nomi" className="w-full p-2.5 text-sm rounded-xl border-slate-200 outline-none focus:ring-2 ring-emerald-100"/>
                                    <textarea value={data.buyerAddress} onChange={e=>setData({...data, buyerAddress: e.target.value})} placeholder="Manzil" className="w-full p-2.5 text-sm rounded-xl border-slate-200 h-16 resize-none outline-none"/>
                                </div>
                            </div>
                        )}

                        {step === 3 && (
                            <div className="space-y-3 animate-in fade-in slide-in-from-left-4">
                                {products.map((p, i) => (
                                    <div key={i} className="p-3 bg-slate-50 rounded-2xl border border-slate-100 relative group">
                                        <input value={p.name} onChange={e=>{const n=[...products]; n[i].name=e.target.value; setProducts(n)}} placeholder="Tovar nomi" className="w-full p-2 bg-white border-slate-200 rounded-lg text-sm font-bold mb-2 outline-none"/>
                                        <div className="grid grid-cols-3 gap-2">
                                            <input type="number" value={p.qty} onChange={e=>{const n=[...products]; n[i].qty=Number(e.target.value); setProducts(n)}} className="p-2 text-xs border rounded-lg" placeholder="Soni"/>
                                            <input value={p.unit} onChange={e=>{const n=[...products]; n[i].unit=e.target.value; setProducts(n)}} className="p-2 text-xs border rounded-lg" placeholder="Birlik"/>
                                            <input type="number" value={p.price} onChange={e=>{const n=[...products]; n[i].price=Number(e.target.value); setProducts(n)}} className="p-2 text-xs border rounded-lg" placeholder="Narx"/>
                                        </div>
                                    </div>
                                ))}
                                <button onClick={()=>setProducts([...products, {name:'', qty:1, unit:'dona', price:0, weightPerUnit: 1, volumePerUnit: 0.01}])} className="w-full py-3 border-2 border-dashed border-indigo-200 rounded-2xl text-xs font-bold text-indigo-600 hover:bg-indigo-50 transition">+ Yangi Tovar</button>
                            </div>
                        )}

                        {step === 5 && (
                            <div className="animate-in fade-in slide-in-from-left-4">
                                <div 
                                    onClick={() => templateInputRef.current?.click()}
                                    className="p-8 border-2 border-dashed border-slate-200 rounded-[2rem] flex flex-col items-center justify-center text-slate-400 hover:border-indigo-400 hover:bg-indigo-50 transition-all cursor-pointer group"
                                >
                                    {backgroundImg ? (
                                        <div className="flex flex-col items-center">
                                            <img src={backgroundImg} className="w-20 h-20 object-cover rounded-lg mb-2 shadow-md"/>
                                            <span className="text-[10px] font-bold text-emerald-600 uppercase">Shablon yuklandi ✅</span>
                                        </div>
                                    ) : (
                                        <>
                                            <Upload size={32} className="mb-2 group-hover:text-indigo-600"/>
                                            <span className="text-xs font-bold">Firmenniy Blank Yuklash</span>
                                            <span className="text-[10px] mt-1 opacity-60">Faqat JPG/PNG</span>
                                        </>
                                    )}
                                </div>
                                <input type="file" ref={templateInputRef} className="hidden" accept="image/*" onChange={handleTemplateUpload}/>
                            </div>
                        )}
                    </div>
                </div>

                {/* Footer Nav */}
                <div className="p-6 border-t border-slate-100 flex justify-between bg-white">
                    <button onClick={() => setStep(s => Math.max(1, s-1))} disabled={step === 1} className="p-3 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-30"><ChevronLeft size={20}/></button>
                    {step < 5 ? (
                        <button onClick={() => setStep(s => s + 1)} className="px-8 py-3 bg-indigo-600 text-white rounded-xl font-bold shadow-lg shadow-indigo-100 flex items-center gap-2">Keyingi <ArrowRight size={18}/></button>
                    ) : (
                        <button onClick={handleFinalizeWithLogistics} className="px-8 py-3 bg-slate-900 text-white rounded-xl font-bold shadow-lg flex items-center gap-2">Tayyor <Printer size={18}/></button>
                    )}
                </div>
            </div>

            {/* PREVIEW CANVAS */}
            <div className="flex-1 bg-slate-200 relative flex flex-col items-center overflow-auto p-8">
                <div className="sticky top-0 right-0 z-30 mb-4 bg-white/80 backdrop-blur-md px-4 py-2 rounded-2xl shadow-sm border border-white flex gap-4 print:hidden">
                    <button onClick={()=>setScale(s=>Math.max(0.3, s-0.1))} className="p-1 hover:bg-slate-100 rounded text-slate-600"><ZoomOut size={16}/></button>
                    <span className="text-xs font-bold min-w-[30px] text-center">{Math.round(scale*100)}%</span>
                    <button onClick={()=>setScale(s=>Math.min(1.5, s+0.1))} className="p-1 hover:bg-slate-100 rounded text-slate-600"><ZoomIn size={16}/></button>
                    <div className="w-px h-4 bg-slate-200"></div>
                    <button onClick={() => setIsEditMode(!isEditMode)} className={clsx("text-xs font-bold flex items-center gap-2", isEditMode ? "text-indigo-600" : "text-slate-500")}>
                        <Move size={14}/> {isEditMode ? "Tahrirda" : "Ko'rish"}
                    </button>
                </div>

                <div 
                    className="bg-white w-[794px] h-[1123px] shadow-2xl relative shrink-0 transition-transform origin-top" 
                    style={{ transform: `scale(${scale})` }}
                    id="document-paper" onMouseMove={handleMouseMove} onMouseUp={handleMouseUp}
                >
                    {useTemplate && backgroundImg && <img src={backgroundImg} className="absolute inset-0 w-full h-full object-cover z-0 pointer-events-none"/>}
                    {isAnalyzingTemplate && <div className="absolute inset-0 z-50 bg-white/80 flex items-center justify-center flex-col animate-pulse"><ScanLine size={48} className="text-indigo-600 mb-2"/><p className="text-lg font-bold">AI Tahlil...</p></div>}
                    
                    <div className="relative z-10 w-full h-full p-10 font-serif">
                        {renderField('docNumber', data.docNumber)}
                        {renderField('docDate', data.docDate)}
                        {renderField('sellerName', data.sellerName, true)}
                        {renderField('sellerAddress', data.sellerAddress)}
                        {renderField('buyerName', data.buyerName, true)}
                        {renderField('buyerAddress', data.buyerAddress)}
                        
                        {/* Table */}
                        <div style={{ position: 'absolute', top: `${layoutConfig.tableStart.y}px`, left: `${layoutConfig.tableStart.x}px`, width: `${layoutConfig.tableStart.w}px` }} onMouseDown={(e) => handleMouseDown(e, 'tableStart')}>
                            <table className="w-full text-[11px] border-collapse">
                                <thead><tr className="border-b border-black"><th className="p-1 text-left w-8">#</th><th className="p-1 text-left">Nomi</th><th className="p-1 text-center w-12">Birlik</th><th className="p-1 text-center w-12">Soni</th><th className="p-1 text-right w-20">Narx</th><th className="p-1 text-right w-24">Jami</th></tr></thead>
                                <tbody>{products.map((p, i) => (<tr key={i} className="border-b border-slate-100"><td className="p-1">{i+1}</td><td className="p-1">{p.name}</td><td className="p-1 text-center">{p.unit}</td><td className="p-1 text-center">{p.qty}</td><td className="p-1 text-right">{p.price.toFixed(2)}</td><td className="p-1 text-right">{(p.qty*p.price).toFixed(2)}</td></tr>))}</tbody>
                            </table>
                        </div>
                        
                        {renderField('totalValue', <span className="text-sm font-bold">Total: {getTotalSum().toLocaleString()} {data.currency}</span>)}
                        {renderField('signatureSeller', `Seller: ${data.sellerDirector}`)}
                        {renderField('signatureBuyer', `Buyer: ${data.buyerDirector}`)}
                    </div>
                </div>
            </div>
        </div>

        {/* --- DYNAMIC LOGISTICS & ANALYSIS MODAL --- */}
        {showLogisticsModal && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300">
                <div className="bg-white w-full max-w-xl rounded-[3rem] shadow-2xl border border-white overflow-hidden relative animate-in zoom-in-95 duration-300">
                    <button onClick={triggerPrint} className="absolute top-8 right-8 p-2 text-slate-400 hover:text-slate-600 transition-colors"><X size={24}/></button>

                    <div className="p-10">
                        <div className="flex items-center gap-4 mb-8">
                            <div className="w-16 h-16 bg-indigo-600 rounded-3xl flex items-center justify-center text-white shadow-xl shadow-indigo-200">
                                <Truck size={32} className="animate-bounce" />
                            </div>
                            <div>
                                <h3 className="text-2xl font-black text-slate-800 tracking-tight">Logistika Tahlili</h3>
                                <p className="text-sm text-slate-500 font-medium">Tizim yukingizni o'rganib chiqdi</p>
                            </div>
                        </div>

                        {/* AI Analysis Cards */}
                        <div className="grid grid-cols-2 gap-4 mb-8">
                            <div className="bg-slate-50 p-5 rounded-[2rem] border border-slate-100">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-1"><Scale size={12}/> Og'irlik</p>
                                <p className="text-2xl font-black text-slate-800">{analyzeLogisticsNeeds().totalWeight.toLocaleString()} <span className="text-xs font-bold text-slate-400">kg</span></p>
                            </div>
                            <div className="bg-slate-50 p-5 rounded-[2rem] border border-slate-100">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-1"><Boxes size={12}/> Hajm</p>
                                <p className="text-2xl font-black text-slate-800">{analyzeLogisticsNeeds().totalVolume.toFixed(1)} <span className="text-xs font-bold text-slate-400">m³</span></p>
                            </div>
                            <div className="col-span-2 bg-indigo-50 p-5 rounded-[2rem] border border-indigo-100 flex items-center justify-between">
                                <div>
                                    <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1">Tavsiya etilgan transport</p>
                                    <p className="text-lg font-black text-indigo-900">{analyzeLogisticsNeeds().recommendedTruck}</p>
                                </div>
                                <div className="p-3 bg-white rounded-2xl shadow-sm text-indigo-600"><BarChart3 size={24}/></div>
                            </div>
                        </div>

                        <p className="text-center text-slate-600 font-bold mb-8 px-6">
                            Ushbu yukni tashish uchun logistika bo'limiga so'rov yuborilsinmi?
                        </p>

                        {!logisticsSent ? (
                            <div className="flex flex-col gap-3">
                                <button 
                                    onClick={sendToTelegramLogistics}
                                    disabled={isSendingToLogistics}
                                    className="w-full py-5 bg-indigo-600 text-white rounded-2xl font-black text-lg hover:bg-indigo-700 shadow-2xl shadow-indigo-200 transition-all flex items-center justify-center gap-3 active:scale-95 disabled:opacity-70"
                                >
                                    {isSendingToLogistics ? <RefreshCw className="animate-spin" size={24}/> : <Send size={24}/>}
                                    {isSendingToLogistics ? "So'rov yuborilmoqda..." : "Ha, so'rov yuborilsin"}
                                </button>
                                <button 
                                    onClick={triggerPrint}
                                    className="w-full py-5 text-slate-400 font-bold hover:text-slate-600 transition-colors"
                                >
                                    Yo'q, shunchaki chop etish
                                </button>
                            </div>
                        ) : (
                            <div className="bg-emerald-50 border border-emerald-100 p-8 rounded-[2.5rem] text-center animate-in slide-in-from-bottom-4">
                                <div className="w-14 h-14 bg-emerald-500 rounded-full flex items-center justify-center text-white mx-auto mb-4 shadow-lg shadow-emerald-200">
                                    <CheckCircle size={32}/>
                                </div>
                                <h4 className="font-black text-emerald-900 text-xl mb-1">So'rov muvaffaqiyatli!</h4>
                                <p className="text-emerald-700 font-bold">
                                    Logistika guruhi buyurtmani qabul qildi. Chop etilmoqda...
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        )}

        {/* Global Print Styles */}
        <style>{`
            @media print {
                @page { margin: 0; size: A4; }
                body { background: white !important; -webkit-print-color-adjust: exact; }
                #document-paper { 
                    transform: none !important; 
                    box-shadow: none !important;
                    margin: 0 !important;
                    width: 210mm !important;
                    height: 297mm !important;
                }
                .print\\:hidden, button, header, .wizard, .sticky { display: none !important; }
            }
        `}</style>
    </div>
  );
};

export default DocumentGenerator;
