
import React, { useMemo } from 'react';
import { ReceiptItem, Diner, Assignment } from '../types';

interface Props {
  items: ReceiptItem[];
  diners: Diner[];
  assignments: Assignment[];
  onBack: () => void;
}

const Summary: React.FC<Props> = ({ items, diners, assignments, onBack }) => {
  const getDinerTotal = (dinerId: string) => {
    return assignments
      .filter(a => a.dinerId === dinerId)
      .reduce((sum, a) => {
        const item = items.find(i => i.id === a.itemId);
        if (!item) return sum;
        return sum + (a.quantity * item.pricePerUnit);
      }, 0);
  };

  const grandTotal = useMemo(() => items.reduce((sum, item) => sum + item.totalPrice, 0), [items]);
  
  const assignedTotal = useMemo(() => assignments.reduce((sum, a) => {
    const item = items.find(i => i.id === a.itemId);
    return sum + (a.quantity * (item?.pricePerUnit || 0));
  }, 0), [assignments, items]);

  const pendingAmount = grandTotal - assignedTotal;

  // Find products that are not fully assigned
  const incompleteItems = useMemo(() => {
    return items.map(item => {
        const itemAssignedQty = assignments
            .filter(a => a.itemId === item.id)
            .reduce((sum, a) => sum + a.quantity, 0);
        const remaining = item.quantity - itemAssignedQty;
        return { ...item, remaining };
    }).filter(i => i.remaining > 0.01);
  }, [items, assignments]);

  const allAssignedPerfectly = Math.abs(pendingAmount) < 0.05;

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom duration-500">
      <div className="text-center space-y-2">
        <div className="inline-block p-3 bg-indigo-100 text-indigo-600 rounded-full mb-2">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"/></svg>
        </div>
        <h2 className="text-3xl font-black text-slate-800">Cuentas Claras</h2>
        <p className="text-slate-500">Reparto final de la cuenta.</p>
      </div>

      {/* Main Totals Card */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="bg-slate-900 p-6 flex items-center justify-between text-white">
          <div>
            <p className="text-xs uppercase tracking-widest font-bold text-slate-400">Total Ticket</p>
            <p className="text-3xl font-black">{grandTotal.toFixed(2)}€</p>
          </div>
          <div className="text-right">
            <p className="text-xs uppercase tracking-widest font-bold text-slate-400">Total Asignado</p>
            <p className={`text-2xl font-black ${allAssignedPerfectly ? 'text-green-400' : 'text-amber-400'}`}>
                {assignedTotal.toFixed(2)}€
            </p>
          </div>
        </div>

        {/* Unassigned Warning Section */}
        {!allAssignedPerfectly && (
          <div className="p-4 bg-amber-50 border-b border-amber-100">
            <div className="flex items-center gap-2 text-amber-800 font-bold mb-2">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd"/></svg>
                <span>Faltan {pendingAmount.toFixed(2)}€ por asignar</span>
            </div>
            <div className="space-y-1">
                <p className="text-xs text-amber-700 mb-2">Productos incompletos:</p>
                {incompleteItems.map(item => (
                    <div key={item.id} className="flex justify-between items-center text-sm bg-white/50 p-2 rounded-lg border border-amber-200/50">
                        <span className="text-slate-700 font-medium truncate max-w-[180px]">{item.name}</span>
                        <span className="text-amber-700 font-bold">Faltan {item.remaining.toFixed(1)} uds ({(item.remaining * item.pricePerUnit).toFixed(2)}€)</span>
                    </div>
                ))}
            </div>
          </div>
        )}

        <div className="divide-y divide-slate-50">
          {diners.map(diner => {
            const total = getDinerTotal(diner.id);
            const dinerAssignments = assignments.filter(a => a.dinerId === diner.id);
            
            return (
              <div key={diner.id} className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-black text-xl border border-indigo-100">
                      {diner.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800 text-lg leading-none">{diner.name}</h4>
                      <p className="text-xs text-slate-400 mt-1">{dinerAssignments.length} consumiciones</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-black text-slate-900">{total.toFixed(2)}€</p>
                  </div>
                </div>

                {dinerAssignments.length > 0 && (
                  <div className="bg-slate-50 rounded-2xl p-4 space-y-1.5 border border-slate-100/50">
                    {dinerAssignments.map(a => {
                      const item = items.find(i => i.id === a.itemId);
                      return (
                        <div key={a.itemId} className="flex justify-between text-xs text-slate-500 items-center">
                          <span className="truncate max-w-[160px] font-medium">{item?.name} <span className="text-slate-300 ml-1">x{a.quantity.toFixed(1)}</span></span>
                          <span className="font-bold text-slate-700">{(a.quantity * (item?.pricePerUnit || 0)).toFixed(2)}€</span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Final Check Section */}
        <div className={`p-6 border-t ${allAssignedPerfectly ? 'bg-green-50 border-green-100' : 'bg-slate-50 border-slate-100'}`}>
            <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-slate-600">Balance Final</span>
                {allAssignedPerfectly ? (
                    <span className="px-3 py-1 bg-green-500 text-white text-xs font-black rounded-full uppercase tracking-widest">¡Cuadrado! ✓</span>
                ) : (
                    <span className="px-3 py-1 bg-amber-500 text-white text-xs font-black rounded-full uppercase tracking-widest">Descuadrado</span>
                )}
            </div>
            <div className="mt-2 flex justify-between items-baseline">
                <p className="text-xs text-slate-400">Suma total de consumos individuales</p>
                <p className="font-black text-lg text-slate-800">{assignedTotal.toFixed(2)}€</p>
            </div>
        </div>
      </div>

      <div className="space-y-3 pt-4 pb-12">
        <button
          onClick={() => {
            const shareText = diners.map(d => `${d.name}: ${getDinerTotal(d.id).toFixed(2)}€`).join('\n');
            const detailText = `🍽️ *Resumen Dividimos Coño!*\n\n` + shareText + `\n\n💰 *Total Ticket:* ${grandTotal.toFixed(2)}€`;
            
            if (navigator.share) {
              navigator.share({
                title: 'Cuenta de Dividimos Coño!',
                text: detailText
              });
            } else {
              navigator.clipboard.writeText(detailText);
              alert('Copiado al portapapeles:\n\n' + shareText);
            }
          }}
          className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 active:scale-95"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 100-2.684 3 3 0 000 2.684zm0 12.684a3 3 0 100-2.684 3 3 0 000 2.684z"/></svg>
          Compartir por WhatsApp
        </button>
        
        <button
          onClick={onBack}
          className="w-full bg-white text-slate-600 border border-slate-200 py-4 rounded-xl font-bold hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 15l-3-3m0 0l3-3m-3 3h8M3 12a9 9 0 1118 0 9 9 0 01-18 0z"/></svg>
          Revisar asignaciones
        </button>
      </div>
    </div>
  );
};

export default Summary;
