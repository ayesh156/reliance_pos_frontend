export interface BrandItem {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  isActive?: boolean;
  _count?: {
    products: number;
  };
}

export interface VariantItem {
  id?: number;
  key: string;
  size: string;
  color: string;
  sku: string;
  barcode: string;
  costPrice?: number;
  displayPrice?: number;
  retailPrice: number;
  wholesalePrice?: number;
  comparePrice?: number;
  stock: number;
  imageUrl?: string;
  imageUrls?: string[];
  imageIndexes?: number[];
}

export type ProductVariant = VariantItem;

export interface ProductImageItem {
  id: number;
  imageUrl: string;
  order: number;
  variantId?: number | null;
  isWebImage?: boolean;
  tag?: string | null;
}

export interface ProductItem {
  id: number;
  name: string;
  slug?: string;
  description?: string;
  searchKey?: string;
  categoryId: number;
  category?: { id: number; name: string };
  brandId?: number | null;
  brand?: { id: number; name: string } | null;
  sourceType?: 'IN_HOUSE' | 'INDIAN' | 'EXTERNAL' | string;
  supplierName?: string | null;
  isFeatured?: boolean;
  variants: VariantItem[];
  images?: ProductImageItem[];
  image?: string;
  createdAt: string;
}
