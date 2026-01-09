import React, { useState } from 'react';
import { Scale, FileText, Gavel, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react';
import { generateAppealLetter } from '../services/geminiService';

const AiLawyer = () => {
  const [product, setProduct] = useState("Bolalar Velosipedi");
  const [declaredPrice, setDeclaredPrice] = useState(45);
  const [customsPrice, setCustomsPrice] = useState(60);
  const [isGenerating, setIsGenerating] = useState(false);
  const [letter, setLetter] = useState("");

  const handleGenerate = async () => {
    setIsGenerating(true);
    const result = await generateAppealLetter(product, declaredPrice, customsPrice);
    setLetter(result);
    setIsGenerating(false);
  };

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <div className="p-3 bg-indigo-600 rounded-xl text-white">
          <Scale size={32} />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-800">AI-Advokat & Himoyachi</h2>
          <p className="text-slate-500">Narx korrektivkasi bo'yicha avtomatik apellyatsiya</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Input Form */}
        <div className="lg:col-span-1 space-y-6">
          <div className="glass-card p-6 rounded-xl shadow-sm" style={{ border: 'none' }}>
            <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
              <AlertCircle size={18} className="text-amber-500"/>
              Bojxona E'tirozi
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Tovar Nomi</label>
                <input 
                  type="text" 
                  value={product}
                  onChange={(e) => setProduct(e.target.value)}
                  className="w-full p-2 bg-white border border-slate-200 text-slate-900 rounded-lg text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Sizning Narx ($)</label>
                  <input 
                    type="number" 
                    value={declaredPrice}
                    onChange={(e) => setDeclaredPrice(Number(e.target.value))}
                    className="w-full p-2 bg-white border border-slate-200 rounded-lg text-sm font-bold text-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Bojxona Narxi ($)</label>
                  <input 
                    type="number" 
                    value={customsPrice}
                    onChange={(e) => setCustomsPrice(Number(e.target.value))}
                    className="w-full p-2 bg-white border border-slate-200 rounded-lg text-sm font-bold text-red-600"
                  />
                </div>
              </div>
              <button 
                onClick={handleGenerate}
                disabled={isGenerating}
                className="w-full bg-indigo-600 text-white py-3 rounded-lg font-medium hover:bg-indigo-700 transition flex justify-center items-center gap-2"
              >
                {isGenerating ? <RefreshCw className="animate-spin" size={18}/> : <Gavel size={18}/>}
                {isGenerating ? 'Yozilmoqda...' : 'Apellyatsiya Yozish'}
              </button>
            </div>
          </div>

          <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
             <h4 className="font-bold text-blue-800 text-sm mb-2">Huquqiy Asos</h4>
             <p className="text-xs text-blue-700 leading-relaxed">
               Tizim O'zbekiston Respublikasi Bojxona Kodeksining 303-moddasi va GATT 7-moddasiga asoslanib himoya xatini tuzadi. Shuningdek, xalqaro bozor narxlarini (Alibaba/Amazon) ilova qiladi.
             </p>
          </div>
        </div>

        {/* Letter Preview */}
        <div className="lg:col-span-2">
          <div className="glass-card p-8 rounded-xl min-h-[500px] relative" style={{ border: 'none' }}>
            {letter ? (
              <>
                <div className="absolute top-4 right-4 flex gap-2">
                  <button className="text-slate-400 hover:text-indigo-600" title="Nusxalash"><FileText size={20}/></button>
                  <button className="text-slate-400 hover:text-emerald-600" title="Tasdiqlash"><CheckCircle size={20}/></button>
                </div>
                <div className="prose prose-sm max-w-none">
                  <pre className="whitespace-pre-wrap font-serif text-slate-800 leading-7 bg-white p-6 rounded shadow-inner border border-slate-100">
                    {letter}
                  </pre>
                </div>
                <div className="mt-8 pt-4 border-t border-slate-100 flex justify-between items-center">
                   <div className="flex gap-2">
                     <span className="bg-slate-100 text-slate-600 px-2 py-1 rounded text-xs">📄 Alibaba.pdf</span>
                     <span className="bg-slate-100 text-slate-600 px-2 py-1 rounded text-xs">📄 Export_Decl.pdf</span>
                   </div>
                   <button className="bg-emerald-600 text-white px-6 py-2 rounded-lg text-sm font-bold hover:bg-emerald-700 shadow-md shadow-emerald-200">
                     E-Imzo bilan Yuborish
                   </button>
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-slate-300">
                 <FileText size={64} className="mb-4 opacity-50"/>
                 <p>Ma'lumotlarni kiriting va "Yozish" tugmasini bosing</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AiLawyer;