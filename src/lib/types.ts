export type LeadStatus = 'prospectado' | 'abordado' | 'fechado';

export type StoreTheme =
  | 'minimal-luxe'
  | 'urbano-bold'
  | 'organico-fresh'
  | 'tech-moderno';

export interface StoreProduct {
  id: string;
  name: string;
  priceBrl: number;
  description: string;
  badge?: string;
}

export interface StoreTestimonial {
  author: string;
  text: string;
}

export interface StoreLead {
  id: string;
  slug: string;
  name: string;
  category: string;
  city: string;
  whatsapp: string;
  sourceUrl?: string | null;
  status: LeadStatus;
  theme: StoreTheme;
  accentColor: string;
  headline: string;
  subheadline: string;
  openingHours: string;
  address: string;
  pixDiscountPercent: number;
  products: StoreProduct[];
  testimonials: StoreTestimonial[];
  whatsappPitch: string;
  setupPriceBrl: number;
  monthlyPriceBrl: number;
  createdAt: string;
  updatedAt: string;
}

export interface LocalProspect {
  id: string;
  name: string;
  category: string;
  city: string;
  address: string;
  phone?: string;
  website?: string;
  hasWebsite: boolean;
}
