import { relations } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const videoCategoryEnum = pgEnum("video_category", [
  "cinematography",
  "ai_videography",
]);

export const videos = pgTable(
  "videos",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    title: text("title").notNull(),
    slug: text("slug").notNull().unique(),
    description: text("description"),
    category: videoCategoryEnum("category").notNull(),
    youtubeVideoId: text("youtube_video_id").notNull(),
    coverImageUrl: text("cover_image_url"),
    year: integer("year"),
    isPublished: boolean("is_published").notNull().default(false),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index("videos_category_published_order_idx").on(
      table.category,
      table.isPublished,
      table.sortOrder
    ),
  ]
);

export const videoSnapshots = pgTable(
  "video_snapshots",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    videoId: uuid("video_id")
      .notNull()
      .references(() => videos.id, { onDelete: "cascade" }),
    imageUrl: text("image_url").notNull(),
    cloudinaryPublicId: text("cloudinary_public_id"),
    altText: text("alt_text"),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("video_snapshots_video_order_idx").on(table.videoId, table.sortOrder),
  ]
);

export const photographs = pgTable(
  "photographs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    title: text("title").notNull(),
    description: text("description"),
    imageUrl: text("image_url").notNull(),
    cloudinaryPublicId: text("cloudinary_public_id"),
    altText: text("alt_text"),
    width: integer("width"),
    height: integer("height"),
    isPublished: boolean("is_published").notNull().default(false),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index("photographs_published_order_idx").on(
      table.isPublished,
      table.sortOrder
    ),
  ]
);

/**
 * Authorised administrators referencing Neon Auth's managed `neon_auth.user.id` (uuid).
 * No passwords or duplicate user profiles are stored here.
 */
export const adminUsers = pgTable("admin_users", {
  authUserId: uuid("auth_user_id").primaryKey(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const videosRelations = relations(videos, ({ many }) => ({
  snapshots: many(videoSnapshots),
}));

export const videoSnapshotsRelations = relations(videoSnapshots, ({ one }) => ({
  video: one(videos, {
    fields: [videoSnapshots.videoId],
    references: [videos.id],
  }),
}));

export type VideoRow = typeof videos.$inferSelect;
export type NewVideoRow = typeof videos.$inferInsert;
export type VideoSnapshotRow = typeof videoSnapshots.$inferSelect;
export type PhotographRow = typeof photographs.$inferSelect;
export type AdminUserRow = typeof adminUsers.$inferSelect;
