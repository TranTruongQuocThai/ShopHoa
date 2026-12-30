export type Category = { id: number; slug: string; name: string; description: string; sort: number };

export type Product = {
  id: number;
  slug: string;
  code: string;
  name: string;
  categoryId: number;
  categoryName: string;
  categorySlug: string;
  price: number;
  salePrice: number | null;
  description: string;
  contents: string;
  occasions: string[];
  image: string;
  /** Hình minh họa khi chưa có ảnh, dạng "kiểu:màu" */
  art: string;
  featured: boolean;
  hidden: boolean;
  isSample: boolean;
};

export type Settings = {
  shopName: string;
  tagline: string;
  logo: string;
  hotline: string;
  zalo: string;
  email: string;
  address: string;
  hours: string;
  deliveryArea: string;
  deliveryTime: string;
  deliveryFee: string;
  timeSlots: string;
  commitments: string;
  returnPolicy: string;
  payment: string;
  productIntro: string;
  highlights: string;
  facebook: string;
  youtube: string;
  tiktok: string;
};

export const OCCASIONS = [
  { slug: "sinh-nhat", name: "Sinh nhật" },
  { slug: "tinh-yeu", name: "Tình yêu" },
  { slug: "khai-truong", name: "Khai trương" },
  { slug: "cam-on", name: "Cảm ơn" },
  { slug: "tan-gia", name: "Tân gia" },
  { slug: "chia-buon", name: "Chia buồn" },
] as const;
