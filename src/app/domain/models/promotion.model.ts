export interface Promotion {
  id: string;
  code: string;
  type: 'percentage' | 'fixed';
  value: number;
  minOrderValue?: number;
  maxDiscount?: number;
  isActive: boolean;
  startsAt: Date;
  endsAt: Date;
}
