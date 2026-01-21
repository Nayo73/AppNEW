
import React, { useState, useCallback } from 'react';
import { Diner, ReceiptItem, Assignment, Step } from './types';
import { parseReceiptImage } from './services/geminiService';
import DinerManager from './components/DinerManager';
import ReceiptUploader from './components/ReceiptUploader';
import ItemAssigner from './components/ItemAssigner';
import Summary from './components/Summary';

const App: React.FC = () => {
  const [step, setStep] = useState<Step>('setup-diners');
  const [diners, setDiners] = useState<Diner[]>([
    { id: '1', name: 'Tú' }
  ]);
  const [items, setItems] = useState<ReceiptItem[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleStartOver = () => {
    setStep('setup-diners');
    setItems([]);
    setAssignments([]);
    setError(null);
  };

  const handleReceiptUploaded = async (base64: string) => {
    setStep('processing');
    setError(null);
    try {
      const parsedItems = await parseReceiptImage(base64);
      setItems(parsedItems);
      setStep('assign-items');
    } catch (err: any) {
      setError(err.message || 'Error desconocido');
      setStep('upload-receipt');
    }
  };

  const updateAssignments = useCallback((newAssignments: Assignment[]) => {
    setAssignments(newAssignments);
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b border-slate-200 px-4 py-4 sticky top-0 z-50">
        <div className="max-w-xl mx-auto flex items-center justify-between">
          <h1 className="text-xl font-bold text-indigo-600 flex items-center gap-2">
            <span className="text-2xl">🍽️</span> Dividimos Coño!
          </h1>
          {step !== 'setup-diners' && (
            <button 
              onClick={handleStartOver}
              className="text-sm font-medium text-slate-500 hover:text-indigo-600 transition-colors"
            >
              Reiniciar
            </button>
          )}
        </div>
      </header>

      <main className="flex-1 max-w-xl w-full mx-auto p-4 pb-24">
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm animate-pulse">
            ⚠️ {error}
          </div>
        )}

        {step === 'setup-diners' && (
          <DinerManager 
            diners={diners} 
            setDiners={setDiners} 
            onNext={() => setStep('upload-receipt')} 
          />
        )}

        {step === 'upload-receipt' && (
          <ReceiptUploader onUpload={handleReceiptUploaded} />
        )}

        {step === 'processing' && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="relative w-20 h-20 mb-6">
              <div className="absolute inset-0 border-4 border-indigo-100 rounded-full"></div>
              <div className="absolute inset-0 border-4 border-indigo-600 rounded-full border-t-transparent animate-spin"></div>
            </div>
            <h2 className="text-xl font-bold text-slate-800 mb-2">Analizando Ticket...</h2>
            <p className="text-slate-500">Nuestra IA está leyendo los productos y precios. Esto tomará unos segundos.</p>
          </div>
        )}

        {step === 'assign-items' && (
          <ItemAssigner 
            items={items} 
            diners={diners} 
            assignments={assignments}
            onChange={updateAssignments}
            onFinish={() => setStep('summary')}
          />
        )}

        {step === 'summary' && (
          <Summary 
            items={items} 
            diners={diners} 
            assignments={assignments} 
            onBack={() => setStep('assign-items')}
          />
        )}
      </main>
      
      {/* Footer Branding or Info */}
      <footer className="py-4 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} Dividimos Coño! - Hecho con IA
      </footer>
    </div>
  );
};

export default App;
