
import React, { useState } from 'react';
import { BadgeCheck, Truck, FlaskConical, CheckCircle } from 'lucide-react';

const Certification = () => {
  const [status, setStatus] = useState('IDLE'); // IDLE, COURIER, LAB, DONE

  const startProcess = () => {
     setStatus('COURIER');
     setTimeout(() => setStatus('LAB'), 2000);
     setTimeout(() => setStatus('DONE'), 4000);
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
       <div className="flex items-center gap-4 mb-8">
        <div className="p-3 bg-pink-600 rounded-xl text-white">
          <BadgeCheck size={32} />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Zero-Click Certification</h2>
          <p className="text-slate-500">Laboratoriya va Sertifikatlash avtomatizatsiyasi</p>
        </div>
      </div>

      <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 text-center">
         {status === 'IDLE' && (
            <div className="py-10">
               <FlaskConical size={64} className="mx-auto text-slate-300 mb-6"/>
               <h3 className="text-xl font-bold text-slate-800 mb-2">Yangi Ariza: Bolalar Velosipedi</h3>
               <p className="text-slate-500 mb-8">Namuna olish uchun kuryer chaqirishga tayyormisiz?</p>
               <button 
                  onClick={startProcess}
                  className="bg-pink-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-pink-700 shadow-xl shadow-pink-200 transition-transform active:scale-95"
               >
                  Kuryer Chaqirish (Yandex Go)
               </button>
            </div>
         )}

         {status !== 'IDLE' && (
            <div className="space-y-8 py-8">
               <div className={`flex items-center gap-4 p-4 rounded-xl border ${status === 'COURIER' ? 'bg-blue-50 border-blue-200 ring-2 ring-blue-100' : 'opacity-50'}`}>
                  <Truck className="text-blue-600" size={32}/>
                  <div className="text-left">
                     <h4 className="font-bold text-slate-800">1. Kuryer Yo'lda</h4>
                     <p className="text-sm text-slate-500">Nexia 3 (80A777AA) 5 daqiqada yetib keladi.</p>
                  </div>
                  {status !== 'COURIER' && <CheckCircle className="ml-auto text-emerald-500"/>}
               </div>

               <div className={`flex items-center gap-4 p-4 rounded-xl border ${status === 'LAB' ? 'bg-purple-50 border-purple-200 ring-2 ring-purple-100' : 'opacity-50'}`}>
                  <FlaskConical className="text-purple-600" size={32}/>
                  <div className="text-left">
                     <h4 className="font-bold text-slate-800">2. Laboratoriya Tahlili</h4>
                     <p className="text-sm text-slate-500">"UzTest" laboratoriyasida sinov o'tkazilmoqda...</p>
                  </div>
                  {status === 'DONE' && <CheckCircle className="ml-auto text-emerald-500"/>}
               </div>

               {status === 'DONE' && (
                  <div className="flex items-center gap-4 p-4 rounded-xl border bg-emerald-50 border-emerald-200">
                     <BadgeCheck className="text-emerald-600" size={32}/>
                     <div className="text-left">
                        <h4 className="font-bold text-emerald-900">3. Sertifikat Tayyor</h4>
                        <p className="text-sm text-emerald-700">Muvofiqlik sertifikati #UZ-2024-888 tizimga yuklandi.</p>
                     </div>
                     <button className="ml-auto text-xs font-bold bg-white px-3 py-1 rounded border border-emerald-200">Yuklab olish</button>
                  </div>
               )}
            </div>
         )}
      </div>
    </div>
  );
};

export default Certification;
