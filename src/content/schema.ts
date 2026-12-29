import { z } from 'zod';

export const serviceTrackSchema = z.enum(['private-chef', 'catering']);
export type ServiceTrack = z.infer<typeof serviceTrackSchema>;

export const pageIdSchema = z.enum(['home', 'private-chef', 'catering', 'gallery', 'inquire']);
export type PageId = z.infer<typeof pageIdSchema>;

const safeImagePathSchema = z
  .string()
  .regex(
    /^\/images\/(dishes|editorial|menu-dishes)\/[a-z0-9-]+\.webp$/,
    'Image path must be /images/<dishes|editorial|menu-dishes>/<kebab-case>.webp',
  );

const httpsUrlSchema = z
  .string()
  .url()
  .refine((u) => {
    try {
      return new URL(u).protocol === 'https:';
    } catch {
      return false;
    }
  }, 'URL must use https://');

export const courseItemSchema = z.object({
  id: z.string().min(1),
  course: z.string().min(1),
  name: z.string().min(1),
  description: z.string().min(1),
  image: safeImagePathSchema.optional(),
  dietary: z.array(z.string().min(1)).optional(),
  swapIdeas: z.array(z.string().min(1)).optional(),
  recipeNotes: z.string().optional(),
});
export type CourseItem = z.infer<typeof courseItemSchema>;

export const sampleMenuSchema = z.object({
  id: z
    .string()
    .min(1)
    .regex(/^[a-z0-9-]+$/, 'Menu id must be lowercase kebab-case (letters, numbers, hyphens)'),
  serviceTrack: serviceTrackSchema,
  visible: z.boolean().optional().default(true),
  name: z.string().min(1),
  subtitle: z.string().min(1),
  category: z.string().min(1),
  idealFor: z.string().min(1),
  courseCountLabel: z.string().min(1),
  indicativeRange: z.string().min(1),
  heroImage: safeImagePathSchema,
  sourceNote: z.string().optional(),
  courses: z.array(courseItemSchema).min(1),
});
export type SampleMenu = z.infer<typeof sampleMenuSchema>;

export const menuCatalogSchema = z.object({
  schemaVersion: z.number().int().positive(),
  description: z.string().optional(),
  menus: z.array(sampleMenuSchema).min(1),
});
export type MenuCatalog = z.infer<typeof menuCatalogSchema>;

export const galleryPhotoSchema = z.object({
  id: z.string().min(1),
  src: safeImagePathSchema,
  title: z.string().min(1),
  subtitle: z.string().min(1),
  category: z.string().min(1),
  aspect: z.enum(['wide', 'square', 'tall']).optional(),
});
export type GalleryPhoto = z.infer<typeof galleryPhotoSchema>;

export const galleryCatalogSchema = z.object({
  schemaVersion: z.number().int().positive(),
  categories: z.array(z.string().min(1)).min(1),
  photos: z.array(galleryPhotoSchema).min(1),
});
export type GalleryCatalog = z.infer<typeof galleryCatalogSchema>;

export const servicePillarSchema = z.object({
  id: z.string().min(1),
  index: z.string().min(1),
  title: z.string().min(1),
  summary: z.string().min(1),
  details: z.array(z.string().min(1)).min(1),
  image: safeImagePathSchema,
  imageCaption: z.string().min(1),
});
export type ServicePillar = z.infer<typeof servicePillarSchema>;

export const processStepSchema = z.object({
  number: z.string().min(1),
  title: z.string().min(1),
  description: z.string().min(1),
});
export type ProcessStep = z.infer<typeof processStepSchema>;

export const occasionFormatSchema = z.object({
  id: z.string().min(1),
  serviceTrack: serviceTrackSchema,
  title: z.string().min(1),
  guestRange: z.string().min(1),
  description: z.string().min(1),
  recommendedMenuId: z.string().min(1),
});
export type OccasionFormat = z.infer<typeof occasionFormatSchema>;

export const siteConfigSchema = z.object({
  schemaVersion: z.number().int().positive(),
  brand: z.object({
    name: z.string().min(1),
    monogram: z.string().min(1).max(3),
    tagline: z.string().min(1),
    subline: z.string().min(1),
    region: z.string().min(1),
    pedigreeLine: z.string().min(1),
    email: z.string().email(),
    phone: z.string().min(5),
    phoneRaw: z.string().regex(/^\d{7,15}$/, 'phoneRaw must be digits only (country code + number)'),
    instagramHandle: z.string().min(1),
    instagramUrl: httpsUrlSchema,
    seoTitle: z.string().min(1),
    seoDescription: z.string().min(1),
  }),
  heroImages: z.object({
    privateChef: safeImagePathSchema,
    catering: safeImagePathSchema,
    sunlit: safeImagePathSchema,
    editorialFeature: safeImagePathSchema,
    focaccia: safeImagePathSchema,
  }),
  home: z.object({
    headline: z.string().min(1),
    headlineAccent: z.string().min(1),
    privateChefCard: z.object({
      badge: z.string().min(1),
      title: z.string().min(1),
      description: z.string().min(1),
      imageAlt: z.string().min(1),
    }),
    cateringCard: z.object({
      badge: z.string().min(1),
      title: z.string().min(1),
      description: z.string().min(1),
      imageAlt: z.string().min(1),
    }),
    combinePromptLead: z.string().min(1),
    combinePromptCta: z.string().min(1),
    combineConciergePrompt: z.string().min(1),
  }),
  philosophy: z.object({
    eyebrow: z.string().min(1),
    headline: z.string().min(1),
    lead: z.string().min(1),
    body: z.string().min(1),
  }),
  privateChefPage: z.object({
    eyebrow: z.string().min(1),
    headline: z.string().min(1),
    headlineAccent: z.string().min(1),
    ctaLabel: z.string().min(1),
    conciergePrompt: z.string().min(1),
    menuEyebrow: z.string().min(1),
    menuCtaPrefix: z.string().min(1),
    crossLinkLead: z.string().min(1),
    crossLinkCta: z.string().min(1),
  }),
  cateringPage: z.object({
    eyebrow: z.string().min(1),
    headline: z.string().min(1),
    headlineAccent: z.string().min(1),
    ctaLabel: z.string().min(1),
    conciergePrompt: z.string().min(1),
    menuEyebrow: z.string().min(1),
    menuCtaPrefix: z.string().min(1),
    crossLinkLead: z.string().min(1),
    crossLinkCta: z.string().min(1),
  }),
  galleryPage: z.object({
    eyebrow: z.string().min(1),
    headline: z.string().min(1),
  }),
  inquirePage: z.object({
    eyebrow: z.string().min(1),
    headline: z.string().min(1),
    occasionTypes: z.array(z.string().min(1)).min(1),
  }),
  services: z.array(servicePillarSchema).min(1),
  process: z.object({
    privateChef: z.array(processStepSchema).min(1),
    catering: z.array(processStepSchema).min(1),
  }),
  occasions: z.array(occasionFormatSchema).min(1),
  conciergePrompts: z.array(z.string().min(1)).min(1),
});
export type SiteConfig = z.infer<typeof siteConfigSchema>;

export const botConfigSchema = z.object({
  schemaVersion: z.number().int().positive(),
  description: z.string().optional(),
  welcomeMessage: z.string().min(1),
  serviceAreas: z.array(z.string().min(1)).min(1),
  serviceScope: z.array(z.string().min(1)).min(1),
  pricingPolicy: z.string().min(1),
  toneRules: z.array(z.string().min(1)).min(1),
  faqFacts: z.array(z.string().min(1)).min(1),
});
export type BotConfig = z.infer<typeof botConfigSchema>;

export interface EventBrief {
  eventType?: string;
  date?: string;
  location?: string;
  guestCount?: number | string;
  baseMenu?: string;
  customizations?: string[];
  dietaryRequirements?: string[];
  addOns?: string[];
  clientName?: string;
  clientEmail?: string;
  clientPhone?: string;
  additionalNotes?: string;
}

export interface ConciergeTriggerPayload {
  prompt?: string;
  menuId?: string;
}

export interface SubmittedInquiry {
  id: string;
  createdAt: string;
  brief: EventBrief;
  summary: string;
  transcriptLength: number;
  emailDelivered?: boolean;
}
