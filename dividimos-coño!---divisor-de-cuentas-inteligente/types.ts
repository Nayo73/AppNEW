
export interface Diner {
  id: string;
  name: string;
}

export interface ReceiptItem {
  id: string;
  name: string;
  quantity: number;
  pricePerUnit: number;
  totalPrice: number;
}

export interface Assignment {
  itemId: string;
  dinerId: string;
  quantity: number; // How many units this diner consumed
}

export type Step = 'setup-diners' | 'upload-receipt' | 'processing' | 'assign-items' | 'summary';
