export interface Media {
  id: string;
  url: string;
  type: 'image' | 'video';
  fileName: string;
  fileSize: number;
  productId?: string;
  uploadedAt: Date;
}
