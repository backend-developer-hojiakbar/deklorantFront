import React, { useState } from 'react';
import { Zap, Map, TrendingDown, Info, ArrowRight } from 'lucide-react';
import { generateTradeStrategy } from '../services/geminiService';
import { TradeRouteOption } from '../types';

const TradeOptimizer = () => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [strategies, setStrategies] = useState<TradeRouteOption[]>([]);

  const handleSearch = async () => {
    if (!query) return;
    setLoading(true);
    const results = await generateTradeStrategy(query);
    setStrategies(results);
    setLoading(false);
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-amber-500 rounded-xl text-white">
            <Zap size={32} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Strategic Trade Optimizer</h2>
            <p className="text-slate-500">Eng arzon va xavfsiz import marshrutlarini topish</p>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="glass-card p-2 rounded-2xl flex items-center mb-10 max-w-3xl mx-auto">
        <input 
          type="text" 
          placeholder="Masalan: Xitoydan sintetika mato olib kelmoqchiman..." 
          className="flex-1 p-4 outline-none text-slate-900 bg-white border border-slate-200 rounded-xl placeholder:text-slate-400 mr-2"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
        />
        <button 
          onClick={handleSearch}
          disabled={loading}
          className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-indigo-700 transition disabled:opacity-70"
        >
          {loading ? 'Tahlil...' : 'Hisoblash'}
        </button>
      </div>

      {/* Results Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {strategies.length > 0 ? (
          strategies.map((strategy) => (
            <div key={strategy.id} className="glass-card rounded-2xl overflow-hidden hover:shadow-xl transition-all group" style={{ border: 'none' }}>
              <div className={`h-2 w-full ${strategy.id === '1' ? 'bg-emerald-500' : strategy.id === '2' ? 'bg-blue-500' : 'bg-amber-500'}`}></div>
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="p-2 bg-slate-50 rounded-lg text-slate-600 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition">
                    <Map size={24} />
                  </div>
                  {strategy.savings > 0 && (
                     <span className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                       <TrendingDown size={14}/> -${strategy.savings} tejash
                     </span>
                  )}
                </div>
                
                <h3 className="text-lg font-bold text-slate-800 mb-2">{strategy.method}</h3>
                <p className="text-sm text-slate-500 leading-relaxed mb-6 min-h-[60px]">
                  {strategy.description}
                </p>

                <div className="space-y-3 pt-4 border-t border-slate-100">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Tranzit vaqti</span>
                    <span className="font-semibold text-slate-700">{strategy.transitTime}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Xarajat</span>
                    <span className="font-semibold text-slate-700">${strategy.estimatedCost.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Xavf darajasi</span>
                    <span className={`font-bold ${strategy.risk === 'LOW' ? 'text-emerald-500' : 'text-amber-500'}`}>
                      {strategy.risk}
                    </span>
                  </div>
                </div>
                
                <button className="w-full mt-6 py-2 rounded-lg bg-slate-50 text-slate-600 font-medium hover:bg-slate-100 transition flex items-center justify-center gap-2 text-sm">
                   Tanlash <ArrowRight size={16}/>
                </button>
              </div>
            </div>
          ))
        ) : (
          !loading && (
            <div className="col-span-3 text-center py-20 opacity-50">
               <Info size={48} className="mx-auto mb-4"/>
               <p>Nimadir qidiring...</p>
            </div>
          )
        )}
      </div>
    </div>
  );
};

export default TradeOptimizer;