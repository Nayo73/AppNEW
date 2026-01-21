
import React, { useState } from 'react';
import { Diner } from '../types';

interface Props {
  diners: Diner[];
  setDiners: React.Dispatch<React.SetStateAction<Diner[]>>;
  onNext: () => void;
}

const DinerManager: React.FC<Props> = ({ diners, setDiners, onNext }) => {
  const [newName, setNewName] = useState('');

  const addDiner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setDiners([...diners, { id: Math.random().toString(36).substr(2, 9), name: newName.trim() }]);
    setNewName('');
  };

  const removeDiner = (id: string) => {
    if (diners.length <= 1) return;
    setDiners(diners.filter(d => d.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold text-slate-800">¿Quiénes cenaron?</h2>
        <p className="text-slate-500">Añade a todos los amigos que compartirán la cuenta.</p>
      </div>

      <form onSubmit={addDiner} className="flex gap-2">
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="Nombre del comensal..."
          className="flex-1 px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
        />
        <button
          type="submit"
          className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-indigo-700 transition-colors active:scale-95"
        >
          Añadir
        </button>
      </form>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 divide-y divide-slate-100">
        {diners.map((diner, idx) => (
          <div key={diner.id} className="p-4 flex items-center justify-between group">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-sm">
                {idx + 1}
              </span>
              <span className="font-medium text-slate-700">{diner.name}</span>
            </div>
            {diners.length > 1 && (
              <button 
                onClick={() => removeDiner(diner.id)}
                className="p-2 text-slate-300 hover:text-red-500 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        ))}
      </div>

      <div className="pt-4">
        <button
          onClick={onNext}
          disabled={diners.length === 0}
          className="w-full bg-slate-900 text-white py-4 rounded-xl font-bold shadow-lg hover:bg-slate-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed sticky bottom-4"
        >
          Siguiente: Subir Ticket
        </button>
      </div>
    </div>
  );
};

export default DinerManager;
