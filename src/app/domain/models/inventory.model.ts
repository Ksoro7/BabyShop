export interface InventoryItem {
  productId: string;
  productName: string;
  size: string;
  color: string;
  quantity: number;
  lowStockThreshold: number;
}
