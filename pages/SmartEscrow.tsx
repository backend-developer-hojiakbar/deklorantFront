
import React, { useState } from 'react';
    import { DollarSign, Lock, CheckCircle, ArrowRight, Shield } from 'lucide-react';

    const SmartEscrow = () => {
      const [step, setStep] = useState(2); // 1: Deposited, 2: Transit, 3: Customs, 4: Paid

      return (
        <div className="p-8 max-w-5xl mx-auto">
          <div className="flex items-center gap-4 mb-8">
            <div className="p-3 bg-emerald-600 rounded-xl text-white">
              <DollarSign size={32} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-800">Smart Contract Escrow</h2>
              <p className="text-slate-500">Blokcheyn asosida xavfsiz to'lov tizimi</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden mb-8">
             <div className="bg-slate-900 p-6 text-white flex justify-between items-center">
                <div>
                   <p className="text-slate-400 text-sm">Escrow Hisob Raqami</p>
                   <p className="font-mono text-xl mt-1">0x71C...9A23</p>
                </div>
                <div className="text-right">
                   <p className="text-slate-400 text-sm">Muzlatilgan Mablag'</p>
                   <p className="font-bold text-3xl text-emerald-400">$45,000.00</p>
                </div>
             </div>

             <div className="p-10">
                {/* Stepper */}
                <div className="relative flex justify-between items-center mb-12">
                   {/* Line */}
                   <div className="absolute left-0 top-1/2 w-full h-1 bg-slate-100 -z-0"></div>
                   <div className="absolute left-0 top-1/2 w-1/2 h-1 bg-emerald-500 -z-0 transition-all duration-1000" style={{width: `${(step-1)*33}%`}}></div>

                   {[1, 2, 3, 4].map((s) => (
                      <div key={s} className={`relative z-10 flex flex-col items-center gap-2 ${s <= step ? 'opacity-100' : 'opacity-40'}`}>
                         <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white transition-all
                            ${s < step ? 'bg-emerald-500' : s === step ? 'bg-indigo-600 ring-4 ring-indigo-100' : 'bg-slate-300'}
                         `}>
                            {s < step ? <CheckCircle size={20}/> : s}
                         </div>
                         <span className="text-xs font-bold text-slate-700 bg-white px-2 py-1 rounded shadow-sm">
                            {s === 1 ? 'Depozit' : s === 2 ? 'Yuk Yo\'lda' : s === 3 ? 'Bojxona Rasmiylashtiruvi' : 'To\'lov O\'tkazildi'}
                         </span>
                      </div>
                   ))}
                </div>

                {/* Info Card */}
                <div className="flex gap-6 items-center bg-indigo-50 p-6 rounded-xl border border-indigo-100">
                   <Shield size={40} className="text-indigo-600"/>
                   <div className="flex-1">
                      <h4 className="font-bold text-indigo-900 text-lg">Hozirgi Holat: Yuk Yo'lda</h4>
                      <p className="text-indigo-700 text-sm mt-1">
                         Mablag' Smart Kontraktda xavfsiz saqlanmoqda. Bojxona bazasidan "IM-40" (Erkin muomala) rejimi tasdiqlangach, pul avtomatik ravishda Xitoylik hamkorga (Shanghai Trading Co.) o'tkaziladi.
                      </p>
                   </div>
                   {step === 2 && (
                     <button 
                        onClick={() => setStep(3)} // Simulate progress
                        className="px-6 py-3 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-200"
                     >
                        Simulyatsiya: Chegaraga Keldi
                     </button>
                   )}
                   {step === 3 && (
                     <button 
                        onClick={() => setStep(4)} 
                        className="px-6 py-3 bg-emerald-600 text-white rounded-lg font-bold hover:bg-emerald-700 shadow-lg shadow-emerald-200"
                     >
                        Simulyatsiya: Deklaratsiya Tasdiqlandi
                     </button>
                   )}
                </div>
             </div>
          </div>
        </div>
      );
    };

    export default SmartEscrow;
