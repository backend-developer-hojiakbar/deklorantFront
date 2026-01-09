
import React from 'react';
import { Activity, Truck, AlertTriangle, CloudRain, Clock, MapPin } from 'lucide-react';

const DigitalTwin = () => {
  return (
    <div className="p-8 h-[calc(100vh-64px)] overflow-hidden flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-blue-600 rounded-xl text-white">
            <Activity size={32} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Predictive Digital Twin</h2>
            <p className="text-slate-500">Yuk harakati va kelajak prognozi</p>
          </div>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6 min-h-0">
        
        {/* Map Placeholder */}
        <div className="lg:col-span-2 bg-slate-200 rounded-2xl relative overflow-hidden group border-4 border-white shadow-sm">
           <div className="absolute inset-0 bg-[url('https://api.mapbox.com/styles/v1/mapbox/dark-v10/static/65.0,41.0,4,0/800x600?access_token=pk.xxx')] bg-cover bg-center opacity-80 mix-blend-multiply bg-slate-800"></div>
           
           {/* Simulated Map UI */}
           <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
              <div className="relative">
                 <div className="w-4 h-4 bg-blue-500 rounded-full animate-ping absolute"></div>
                 <div className="w-4 h-4 bg-blue-500 rounded-full border-2 border-white relative z-10"></div>
                 <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-white px-3 py-1 rounded shadow text-xs font-bold whitespace-nowrap">
                    TRuck-885 (Volvo)
                 </div>
              </div>
           </div>

           {/* Route Line Simulation */}
           <svg className="absolute inset-0 w-full h-full pointer-events-none">
              <path d="M 200 400 Q 400 300 600 250" stroke="#3b82f6" strokeWidth="4" fill="none" strokeDasharray="10 5" className="animate-pulse"/>
           </svg>

           {/* Alerts on Map */}
           <div className="absolute top-20 right-20 bg-red-500 text-white p-2 rounded-lg shadow-lg animate-bounce">
              <AlertTriangle size={20} />
           </div>
        </div>

        {/* Sidebar Info */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 overflow-y-auto">
           <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Truck size={18}/> Yuk Tafsilotlari
           </h3>
           
           <div className="space-y-6">
              <div className="p-4 bg-slate-50 rounded-xl">
                 <p className="text-xs text-slate-400 uppercase mb-1">Hozirgi Joylashuv</p>
                 <p className="font-bold text-lg text-slate-800">Qizilo'rda, Qozog'iston</p>
                 <p className="text-xs text-emerald-600 mt-1 flex items-center gap-1">
                    <Activity size={12}/> Harakatda (85 km/soat)
                 </p>
              </div>

              <div>
                 <h4 className="font-bold text-sm text-slate-700 mb-3">AI Prognozlari</h4>
                 <div className="space-y-3">
                    <div className="flex gap-3 items-start p-3 bg-amber-50 border border-amber-100 rounded-lg">
                       <AlertTriangle className="text-amber-500 shrink-0" size={18}/>
                       <div>
                          <p className="text-xs font-bold text-amber-800">Tirbandlik Xavfi</p>
                          <p className="text-xs text-amber-700 mt-1">"Yallama" postida 12 soatlik navbat. "G'ishtko'prik" orqali o'tish tavsiya etiladi.</p>
                       </div>
                    </div>

                    <div className="flex gap-3 items-start p-3 bg-blue-50 border border-blue-100 rounded-lg">
                       <CloudRain className="text-blue-500 shrink-0" size={18}/>
                       <div>
                          <p className="text-xs font-bold text-blue-800">Ob-havo Ogohlantirishi</p>
                          <p className="text-xs text-blue-700 mt-1">Keyingi 200 km da kuchli qor bo'roni kutilmoqda. Tezlik pasayishi mumkin.</p>
                       </div>
                    </div>
                 </div>
              </div>

              <div className="border-t border-slate-100 pt-4">
                 <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2 text-slate-500">
                       <Clock size={16}/>
                       <span className="text-sm">ETA (Kelish vaqti)</span>
                    </div>
                    <span className="font-mono font-bold text-slate-800">14 Fev, 08:30</span>
                 </div>
                 <div className="mt-4 p-3 bg-indigo-50 rounded-lg text-center">
                    <p className="text-xs text-indigo-600 font-medium">Ombor Mudiriga Xabar Yuborildi ✅</p>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default DigitalTwin;
