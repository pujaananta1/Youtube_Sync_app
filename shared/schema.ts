import { sql } from "drizzle-orm";
import { pgTable, text, varchar, boolean, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const rooms = pgTable("rooms", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  code: varchar("code", { length: 10 }).notNull().unique(),
  name: text("name").notNull(),
  hostId: varchar("host_id").notNull(),
  isPrivate: boolean("is_private").default(false),
  currentVideoUrl: text("current_video_url"),
  currentVideoId: text("current_video_id"),
  currentVideoTitle: text("current_video_title"),
  currentVideoChannel: text("current_video_channel"),
  currentVideoTime: text("current_video_time").default("0"),
  isPlaying: boolean("is_playing").default(false),
  videoQueue: jsonb("video_queue").$type<VideoQueueItem[]>().default([]),
  settings: jsonb("settings").$type<RoomSettings>().default({
    autoSync: true,
    allowQueueAdd: true,
    showCursors: false
  }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull(),
  roomId: varchar("room_id"),
  isOnline: boolean("is_online").default(true),
  joinedAt: timestamp("joined_at").defaultNow(),
});

export const activities = pgTable("activities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  roomId: varchar("room_id").notNull(),
  userId: varchar("user_id").notNull(),
  type: text("type").notNull(), // 'user_joined', 'user_left', 'video_started', 'video_paused', 'video_added_to_queue'
  message: text("message").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Type definitions
export interface VideoQueueItem {
  id: string;
  url: string;
  videoId: string;
  title: string;
  channel: string;
  duration: string;
  thumbnail: string;
  addedBy: string;
}

export interface RoomSettings {
  autoSync: boolean;
  allowQueueAdd: boolean;
  showCursors: boolean;
}

// Insert schemas
export const insertRoomSchema = createInsertSchema(rooms).omit({
  id: true,
  createdAt: true,
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  joinedAt: true,
});

export const insertActivitySchema = createInsertSchema(activities).omit({
  id: true,
  createdAt: true,
});

// Video URL validation schema
export const youtubeUrlSchema = z.object({
  url: z.string().url().refine((url) => {
    const youtubeRegex = /^https?:\/\/(www\.)?(youtube\.com\/watch\?v=|youtu\.be\/)[\w-]+/;
    return youtubeRegex.test(url);
  }, "Invalid YouTube URL"),
});

// Room join schema
export const joinRoomSchema = z.object({
  code: z.string().min(1, "Room code is required"),
  username: z.string().min(1, "Username is required"),
});

// Video control schema
export const videoControlSchema = z.object({
  action: z.enum(["play", "pause", "seek"]),
  time: z.string().optional(),
});

// Queue management schema
export const queueActionSchema = z.object({
  action: z.enum(["add", "remove", "clear"]),
  videoUrl: z.string().url().optional(),
  itemId: z.string().optional(),
});

// Types
export type InsertRoom = z.infer<typeof insertRoomSchema>;
export type Room = typeof rooms.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertActivity = z.infer<typeof insertActivitySchema>;
export type Activity = typeof activities.$inferSelect;
