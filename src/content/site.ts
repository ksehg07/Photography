import type { SiteConfig } from "@/types/site";

export const siteConfig: SiteConfig = {
  brandName: "Sarthak Rajkunwar Bharija",
  tagline: "Cinematography, Photography & AI Films",
  description:
    "Portfolio of Sarthak Rajkunwar Bharija — minimalist, media-first cinematography, photography, and AI films.",
  // Public contact email (used by the Contact page mailto: CTA)
  email: "sarthakrajkunwarbharija@gmail.com",
  location: "New Delhi / Mumbai, India",
  availabilityNote: "Available for commissions and narrative projects worldwide.",
  // Replace `imageUrl` below with your final Cloudinary URL when ready.
  contactBanner: {
    imageUrl:
      "https://res.cloudinary.com/bz5plwft/image/upload/v1797947207/Golden_Profile_with_Abstract_Art.png",
    alt: "Portrait of Sarthak Rajkunwar Bharija, filmmaker and creative director",
    heading: "Filmmaker &\nCreative Director",
    subheading: "Sarthak Bharija · Founder, Ekaa Devisers",
  },
  nav: [
    { label: "Cinematography", href: "/cinematography" },
    { label: "Photography", href: "/photography" },
    { label: "AI Films", href: "/ai-videography" },
    { label: "Contact", href: "/contact" },
  ],
  socials: [
    {
      platform: "instagram",
      label: "Instagram",
      url: "https://instagram.com",
    },
    {
      platform: "youtube",
      label: "YouTube",
      url: "https://youtube.com",
    },
  ],
};
