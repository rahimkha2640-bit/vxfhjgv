export type OrderStatus = 'pending' | 'processing' | 'ready' | 'delivered';

export interface Order {
  id: string;
  customerName: string;
  phoneNumber: string;
  grainType: string;
  weight: number; // in kg
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

export const GRAIN_TYPES = [
  'Wheat (Gehu)',
  'Maize (Makka)',
  'Millet (Bajra)',
  'Gram (Chana)',
  'Multigrain',
  'Other'
];
