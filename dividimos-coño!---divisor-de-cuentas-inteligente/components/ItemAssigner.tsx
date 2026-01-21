
import React, { useState, useMemo } from 'react';
import { ReceiptItem, Diner, Assignment } from '../types';

interface Props {
  items: ReceiptItem[];
  diners: Diner[];
  assignments: Assignment[];
  onChange: (assignments: Assignment[]) => void;
  onFinish: () => void;
}

const ItemAssigner: React.FC<Props> = ({ items, diners, assignments, onChange, onFinish }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const currentItem = items[currentIndex];

  const itemAssignments = useMemo(() => 
    assignments.filter(a => a.itemId === currentItem.id),
    [assignments, currentItem.id]
  );

  const getAssignedQuantity = (dinerId: string) => {
    return itemAssignments.find(a => a.dinerId === dinerId)?.quantity || 0;
  };

  const totalAssignedForItem = useMemo(() => 
    itemAssignments.reduce((sum, a) => sum + a.quantity, 0),
    [itemAssignments]
  );

  const remainingQty = Math.max(0, currentItem.quantity - totalAssignedForItem);

  const updateItemQuantity = (dinerId: string, increment: number) => {
    const currentQty = getAssignedQuantity(dinerId);
    let newQty = currentQty + increment;
    
    if (newQty < 0) newQty = 0;
    // Cap to prevent over-assigning beyond what's on the receipt
    if (newQty > currentItem.quantity) newQty = currentItem.quantity;
    
    // Check if adding this would exceed total quantity
    const otherDinersQty = totalAssignedForItem - currentQty;
    if (otherDinersQty + newQty > currentItem.quantity) {
        newQty = currentItem.quantity - otherDinersQty;
    }

    const otherAssignments = assignments.filter(a => !(a.itemId === currentItem.id && a.dinerId === dinerId));
    
    if (newQty === 0) {
      onChange(otherAssignments);
    } else {
      onChange([...otherAssignments, { itemId: currentItem.id, dinerId, quantity: parseFloat(newQty.toFixed(2)) }]);
    }
  };

  const splitAmongAll = () => {
    const perDiner = currentItem.quantity / diners.length;
    const otherItemsAssignments = assignments.filter(a => a.itemId !== currentItem.id);
    const added = diners.map(d => ({
      itemId: currentItem.id,
      dinerId: d.id,
      quantity: parseFloat(perDiner.toFixed(2))
    }));
    onChange([...otherItemsAssignments, ...added]);
  };

  const isLast = currentIndex === items.length - 1;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-md uppercase tracking-wider">
          Producto {currentIndex + 1} de {items.length}
        </span>
        <div className="flex gap-2">
          <button 
            disabled={currentIndex === 0}
            onClick={() => setCurrentIndex(prev => prev - 1)}
            className="p-2 bg-white border border-slate-200 rounded-lg disabled:opacity-30 hover:bg-slate-50 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"/></svg>
          </button>
          <button 
            disabled={currentIndex === items.length - 1}
            onClick={() => setCurrentIndex(prev => prev + 1)}
            className="p-2 bg-white border border-slate-200 rounded-lg disabled:opacity-30 hover:bg-slate-50 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"/></svg>
          </button>
        </div>
      </div>

      <div className="bg-indigo-600 rounded-2xl p-6 text-white shadow-xl space-y-2 relative overflow-hidden">
        <div className="absolute -right-4 -top-4 opacity-10">
            <svg className="w-24 h-24" fill="currentColor" viewBox="0 0 24 24"><path d="M11 9H9V2H7V9H5V2H3V9C3 11.12 4.66 12.84 6.75 12.97V22H9.25V12.97C11.34 12.84 13 11.12 13 9V2H11V9ZM16 6V14H18.5V22H21V2C18.24 2 16 4.24 16 6Z"/></svg>
        </div>
        <h3 className="text-2xl font-bold leading-tight relative z-10">{currentItem.name}</h3>
        <div className="flex items-center justify-between text-indigo-100 relative z-10">
          <p>Cantidad total: <span className="text-white font-bold">{currentItem.quantity}</span></p>
          <p>Precio Unit: <span className="text-white font-bold">{currentItem.pricePerUnit.toFixed(2)}€</span></p>
        </div>
        <div className="pt-4 border-t border-indigo-500 mt-4 flex items-center justify-between relative z-10">
          <span className="text-sm">Por asignar</span>
          <span className={`text-xl font-black ${remainingQty > 0.01 ? 'text-white' : 'text-indigo-300'}`}>
            {remainingQty.toFixed(2)}
          </span>
        </div>
      </div>

      <div className="space-y-4">
        <div className="bg-white p-4 rounded-xl border-2 border-dashed border-indigo-200">
            <button 
            onClick={splitAmongAll}
            className="w-full py-3 bg-indigo-50 text-indigo-700 font-bold rounded-lg hover:bg-indigo-100 transition-colors flex items-center justify-center gap-2"
            >
            <span className="text-xl">👥</span> Dividir entre TODOS
            </button>
            <p className="text-[10px] text-center text-slate-400 mt-2 uppercase font-bold tracking-widest">Opción rápida para compartir</p>
        </div>

        <div className="space-y-2 max-h-[40vh] overflow-y-auto pr-1">
          {diners.map(diner => {
            const qty = getAssignedQuantity(diner.id);
            return (
              <div key={diner.id} className={`p-4 rounded-xl border transition-all flex items-center justify-between ${qty > 0 ? 'bg-indigo-50 border-indigo-200' : 'bg-white border-slate-200'}`}>
                <div>
                  <p className={`font-bold ${qty > 0 ? 'text-indigo-900' : 'text-slate-700'}`}>{diner.name}</p>
                  <p className="text-xs text-slate-400">Seleccionado: {qty.toFixed(2)}</p>
                </div>
                <div className="flex items-center gap-1">
                  <button 
                    onClick={() => updateItemQuantity(diner.id, -1)}
                    className="w-10 h-10 flex items-center justify-center rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 active:scale-95 transition-all shadow-sm"
                  >
                    -
                  </button>
                  <div className="w-12 text-center font-black text-slate-800">
                    {qty % 1 === 0 ? qty : qty.toFixed(1)}
                  </div>
                  <button 
                    onClick={() => updateItemQuantity(diner.id, 1)}
                    disabled={remainingQty <= 0}
                    className="w-10 h-10 flex items-center justify-center rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 active:scale-95 transition-all disabled:opacity-30 shadow-sm"
                  >
                    +
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="pt-4 pb-8">
        {isLast ? (
          <button
            onClick={onFinish}
            className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all active:scale-95"
          >
            Ver resumen final 🏁
          </button>
        ) : (
          <button
            onClick={() => setCurrentIndex(prev => prev + 1)}
            className="w-full bg-slate-900 text-white py-4 rounded-xl font-bold shadow-lg hover:bg-slate-800 transition-all active:scale-95 flex items-center justify-center gap-2"
          >
            Siguiente producto
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7l5 5m0 0l-5 5m5-5H6"/></svg>
          </button>
        )}
      </div>
    </div>
  );
};

export default ItemAssigner;
