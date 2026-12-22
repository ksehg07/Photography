export interface NavItem {
  label: string;
  href: string;
}

export interface SocialLink {
  platform: "instagram" | "youtube" | "vimeo" | "linkedin" | "imdb";
  label: string;
  url: string;
}

export interface ContactBannerConfig {
  /** Replaceable Cloudinary banner URL (or public ID when cloud name is configured) */
  imageUrl: string;
  alt: string;
  heading: string;
  subheading: string;
}

export interface SiteConfig {
  brandName: string;
  tagline: string;
  description: string;
  /** Public contact email used for mailto: links (never admin login email) */
  email: string;
  location: string;
  availabilityNote?: string;
  contactBanner: ContactBannerConfig;
  nav: NavItem[];
  socials: SocialLink[];
}
