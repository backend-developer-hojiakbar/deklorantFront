
import React from 'react';
import { ShieldCheck, TrendingUp, TrendingDown, Globe, Phone } from 'lucide-react';

const MarketInsider = () => {
  const insights = [
     { prod: 'Telefon G\'iloflari', myPrice: 1.0, mktPrice: 0.80, trend: 'DOWN', source: 'Guangzhou Tech Ltd' },
     { prod: 'Shakar (1kg)', myPrice: 0.9, mktPrice: 0.85, trend: 'DOWN', source: 'Braziliya Cane Co.' },
  ];

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <div className="p-3 bg-teal-600 rounded-xl text-white">
          <ShieldCheck size={32} />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Market Insider</h2>
          <p className="text-slate-500">Global bozor tahlili va raqobatbardosh narxlar</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
         {insights.map((item, idx) => (
            <div key={idx} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
               <div className="flex justify-between items-start mb-4">
                  <h3 className="font-bold text-lg text-slate-800">{item.prod}</h3>
                  <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                     <TrendingDown size={14}/> Narx Tushmoqda
                  </span>
               </div>
               
               <div className="flex gap-8 mb-6">
                  <div>
                     <p className="text-xs text-slate-400">Sizning Narx</p>
                     <p className="text-xl font-bold text-slate-800">${item.myPrice.toFixed(2)}</p>
                  </div>
                  <div>
                     <p className="text-xs text-slate-400">Bozor O'rtachasi</p>
                     <p className="text-xl font-bold text-emerald-600">${item.mktPrice.toFixed(2)}</p>
                  </div>
               </div>

               <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <p className="text-xs font-bold text-slate-500 uppercase mb-2 flex items-center gap-2">
                     <Globe size={12}/> Alternativ Yetkazib Beruvchi
                  </p>
                  <p className="font-semibold text-slate-800">{item.source}</p>
                  <p className="text-sm text-slate-500 mt-1">Taklif: ${item.mktPrice} (20% arzonroq)</p>
                  <button className="mt-3 text-teal-600 text-sm font-bold flex items-center gap-1 hover:underline">
                     <Phone size={14}/> Kontaktni olish
                  </button>
               </div>
            </div>
         ))}
      </div>
    </div>
  );
};

export default MarketInsider;
