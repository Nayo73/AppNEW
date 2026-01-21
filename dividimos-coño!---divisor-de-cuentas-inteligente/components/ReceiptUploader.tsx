
import React, { useRef, useState } from 'react';

interface Props {
  onUpload: (base64: string) => void;
}

const ReceiptUploader: React.FC<Props> = ({ onUpload }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      setPreview(base64String);
    };
    reader.readAsDataURL(file);
    // Reset inputs so the same file can be selected again if needed
    e.target.value = '';
  };

  const handleConfirm = () => {
    if (preview) {
      // Strip prefix: data:image/png;base64,
      const base64 = preview.split(',')[1];
      onUpload(base64);
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold text-slate-800">Sube tu ticket</h2>
        <p className="text-slate-500">Puedes sacar una foto ahora mismo o adjuntar una imagen de tu galería.</p>
      </div>

      <div className="relative group">
        {/* Hidden inputs for different capture methods */}
        <input
          type="file"
          accept="image/*"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
        />
        <input
          type="file"
          accept="image/*"
          capture="environment"
          ref={cameraInputRef}
          onChange={handleFileChange}
          className="hidden"
        />

        {!preview ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              onClick={() => cameraInputRef.current?.click()}
              className="aspect-square rounded-3xl border-2 border-dashed border-slate-300 bg-white flex flex-col items-center justify-center gap-4 hover:border-indigo-400 hover:bg-indigo-50 transition-all cursor-pointer group shadow-sm"
            >
              <div className="p-5 bg-indigo-50 text-indigo-600 rounded-full group-hover:bg-indigo-100 transition-colors">
                <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <p className="font-semibold text-slate-600">Sacar Foto</p>
            </button>

            <button
              onClick={() => fileInputRef.current?.click()}
              className="aspect-square rounded-3xl border-2 border-dashed border-slate-300 bg-white flex flex-col items-center justify-center gap-4 hover:border-indigo-400 hover:bg-indigo-50 transition-all cursor-pointer group shadow-sm"
            >
              <div className="p-5 bg-slate-50 text-slate-600 rounded-full group-hover:bg-slate-100 transition-colors">
                <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
              </div>
              <p className="font-semibold text-slate-600">Adjuntar Imagen</p>
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="relative aspect-[3/4] rounded-3xl overflow-hidden shadow-xl border border-slate-200 bg-slate-200">
              <img src={preview} alt="Vista previa del ticket" className="w-full h-full object-contain" />
              <button 
                onClick={() => setPreview(null)}
                className="absolute top-4 right-4 bg-white/90 p-2 rounded-full shadow-md text-slate-700 hover:text-red-600 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <button
              onClick={handleConfirm}
              className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold shadow-lg hover:bg-indigo-700 transition-all active:scale-95"
            >
              Confirmar y Analizar
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReceiptUploader;
