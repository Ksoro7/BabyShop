export interface ProductMedia {
  id: string;
  url: string;
  type: string;
  order: number;
}

export interface ProductCategory {
  id: string;
  name: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  description: string;
  price: number;
  stockQty: number;
  category: ProductCategory;
  mediaList: ProductMedia[];
  imageUrl: string;
  isActive: boolean;
  createdAt: string;
}
