import type { Project } from "@/types/project";

export const photographyProjects: Project[] = [
  {
    id: "photo-01",
    slug: "quiet-horizons",
    title: "Quiet Horizons",
    discipline: "photography",
    category: "documentary",
    year: 2025,
    location: "Ladakh, India",
    featured: true,
    order: 2,
    summary:
      "Placeholder photography series exploring high-altitude light, silence, and stillness.",
    coverImage: {
      publicId: "sample/photography/quiet-horizons-cover",
      alt: "Minimalist landscape study from Quiet Horizons series",
      width: 1600,
      height: 1067,
      gravity: "auto",
    },
    gallery: [
      {
        publicId: "sample/photography/quiet-horizons-01",
        alt: "Mountain ridge at dawn",
        width: 1600,
        height: 1067,
        caption: "Frame 01 — First light over the pass",
      },
      {
        publicId: "sample/photography/quiet-horizons-02",
        alt: "Monastery courtyard shadows",
        width: 1200,
        height: 1500,
        caption: "Frame 02 — Courtyard geometry",
      },
    ],
    credits: [{ role: "Photography", name: "Sarthak Rajkunwar Bharija" }],
    hasDetailPage: true,
  },
  {
    id: "photo-02",
    slug: "concrete-and-monsoon",
    title: "Concrete & Monsoon",
    discipline: "photography",
    category: "architecture",
    year: 2024,
    location: "Mumbai, India",
    featured: true,
    order: 4,
    summary:
      "Placeholder architectural study of brutalist facades under monsoon rain.",
    coverImage: {
      publicId: "sample/photography/concrete-monsoon-cover",
      alt: "Architectural study in overcast monsoon light",
      width: 1200,
      height: 1500,
      gravity: "center",
    },
    hasDetailPage: false,
  },
];
