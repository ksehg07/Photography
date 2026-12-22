import { neon } from "@neondatabase/serverless";
import dotenv from "dotenv";
import { drizzle } from "drizzle-orm/neon-http";

dotenv.config({ path: ".env.local" });
dotenv.config();

import * as schema from "./schema";
import { videos, type NewVideoRow } from "./schema";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error("DATABASE_URL environment variable is not configured.");
}

const db = drizzle(neon(databaseUrl), { schema });

const INITIAL_VIDEOS: NewVideoRow[] = [
  // Cinematography
  {
    title: "FolkRoom Edit",
    slug: "folkroom-edit",
    category: "cinematography",
    youtubeVideoId: "uJInJ1CUIsE",
    isPublished: true,
    sortOrder: 1,
  },
  {
    title: "SHOWREEL | MUJTABA AZIZ NAZA",
    slug: "mujtaba-aziz-naza-showreel",
    category: "cinematography",
    youtubeVideoId: "wd47CJtBPdc",
    isPublished: true,
    sortOrder: 2,
  },
  {
    title: "Hazrat Nizamuddin | Documentary",
    slug: "hazrat-nizamuddin-documentary",
    category: "cinematography",
    youtubeVideoId: "yo1G8COTpHg",
    isPublished: true,
    sortOrder: 3,
  },
  {
    title: "Life of a Sculptor | Documentary",
    slug: "life-of-a-sculptor-documentary",
    category: "cinematography",
    youtubeVideoId: "JP8EgCInFpQ",
    isPublished: true,
    sortOrder: 4,
  },
  // AI Videography
  {
    title: "Sanatan Premier League",
    slug: "sanatan-premier-league",
    category: "ai_videography",
    youtubeVideoId: "wW2--0siO_c",
    isPublished: true,
    sortOrder: 1,
  },
  {
    title: "5 Guarantees of Karnataka Government",
    slug: "5-guarantees-of-karnataka-government",
    category: "ai_videography",
    youtubeVideoId: "1oOuhRTIYY8",
    isPublished: true,
    sortOrder: 2,
  },
];

async function seed() {
  console.log("Seeding initial portfolio videos (idempotent)...");

  // onConflictDoNothing ensures subsequent administrator edits in PostgreSQL
  // are never overwritten on re-runs.
  const inserted = await db
    .insert(videos)
    .values(INITIAL_VIDEOS)
    .onConflictDoNothing({ target: videos.slug })
    .returning({ slug: videos.slug });

  console.log(
    `Seed complete. Inserted ${inserted.length} new video(s); existing records preserved.`
  );
}

seed()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  });
