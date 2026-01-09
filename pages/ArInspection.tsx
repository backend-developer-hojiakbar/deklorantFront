
import React, { useState, useRef } from 'react';
import { View, Camera, AlertTriangle, CheckCircle, Upload } from 'lucide-react';
import { fileToGenerativePart, performArInspection } from '../services/geminiService';

const ArInspection = () => {
  const [image, setImage] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length) return;
    const file = e.target.files[0];
    const url = URL.createObjectURL(file);
    setImage(url);
    setAnalyzing(true);
    setResult(null);

    const base64 = await fileToGenerativePart(file);
    const res = await performArInspection(base64.inlineData.data, base64.inlineData.mimeType, 50); // Expecting 50 items mock
    
    // Simulate delay for effect
    setTimeout(() => {
       setResult(res);
       setAnalyzing(false);
    }, 2000);
  };

  return (
    <div className="p-8 h-[calc(100vh-64px)] overflow-hidden flex flex-col">
      <div className="flex items-center gap-4 mb-6">
         <div className="p-3 bg-purple-600 rounded-xl text-white">
            <View size={32} />
         </div>
         <div>
            <h2 className="text-2xl font-bold text-slate-800">AR Warehouse Inspection</h2>
            <p className="text-slate-500">Yukni vizual tekshirish va sanash</p>
         </div>
      </div>

      <div className="flex-1 flex gap-8 min-h-0">
         
         {/* Camera Viewport */}
         <div className="flex-1 bg-black rounded-3xl relative overflow-hidden flex items-center justify-center shadow-2xl">
            {image ? (
               <>
                 <img src={image} className="absolute inset-0 w-full h-full object-contain opacity-80" />
                 
                 {/* AR OVERLAYS */}
                 {analyzing && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/50 z-10">
                       <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                 )}
                 
                 {!analyzing && result && (
                    <div className="absolute inset-0 z-0">
                       {/* Mock Bounding Boxes (CSS simulation for demo) */}
                       <div className="absolute top-[20%] left-[20%] w-[20%] h-[30%] border-2 border-emerald-400 bg-emerald-400/10 shadow-[0_0_15px_rgba(52,211,153,0.5)] flex items-end justify-center">
                          <span className="bg-emerald-600 text-white text-[10px] px-1 rounded mb-1">Batch A</span>
                       </div>
                       <div className="absolute top-[30%] left-[50%] w-[20%] h-[25%] border-2 border-emerald-400 bg-emerald-400/10 shadow-[0_0_15px_rgba(52,211,153,0.5)]"></div>
                       
                       {result.status !== 'OK' && (
                          <div className="absolute bottom-[20%] left-[40%] w-[15%] h-[15%] border-2 border-red-500 bg-red-500/20 animate-pulse flex items-center justify-center">
                             <AlertTriangle className="text-red-500" size={32}/>
                          </div>
                       )}
                    </div>
                 )}
               </>
            ) : (
               <div className="text-center text-slate-500">
                  <Camera size={64} className="mx-auto mb-4 opacity-50"/>
                  <button 
                     onClick={() => fileInputRef.current?.click()}
                     className="bg-purple-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-purple-700 transition"
                  >
                     Rasm Yuklash / Kamera
                  </button>
                  <input type="file" ref={fileInputRef} onChange={handleUpload} className="hidden" accept="image/*" capture="environment" />
               </div>
            )}
         </div>

         {/* Inspection Panel */}
         <div className="w-80 bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col">
            <h3 className="font-bold text-slate-800 mb-6 uppercase text-xs tracking-wider">Tekshiruv Natijasi</h3>
            
            {result ? (
               <div className="space-y-6">
                  <div className={`p-4 rounded-xl text-center border-2 ${result.status === 'OK' ? 'border-emerald-100 bg-emerald-50' : 'border-red-100 bg-red-50'}`}>
                     <span className="block text-4xl font-bold mb-1">{result.actualCount}</span>
                     <span className="text-xs uppercase font-bold tracking-wide opacity-70">Dona aniqlandi</span>
                  </div>

                  <div className="space-y-2">
                     <p className="text-xs font-bold text-slate-400 uppercase">Muammolar</p>
                     {result.issues?.length > 0 ? (
                        result.issues.map((issue: string, i: number) => (
                           <div key={i} className="flex gap-2 text-sm text-red-600 bg-red-50 p-2 rounded">
                              <AlertTriangle size={16} className="shrink-0"/>
                              {issue}
                           </div>
                        ))
                     ) : (
                        <div className="flex gap-2 text-sm text-emerald-600 bg-emerald-50 p-2 rounded">
                           <CheckCircle size={16}/> Hammasi joyida
                        </div>
                     )}
                  </div>
               </div>
            ) : (
               <div className="flex-1 flex items-center justify-center text-slate-300 text-sm">
                  Kutilyapti...
               </div>
            )}

            <div className="mt-auto pt-6 border-t border-slate-100">
               <button className="w-full bg-slate-900 text-white py-3 rounded-xl font-bold text-sm">
                  Akt Tuzish
               </button>
            </div>
         </div>
      </div>
    </div>
  );
};

export default ArInspection;
