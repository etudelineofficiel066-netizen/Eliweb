import { pgTable, text, serial, integer, boolean, timestamp, primaryKey, varchar } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === ENUMS ===
export const userRoles = ["joueur", "organisateur", "admin"] as const;
export const platforms = ["PlayStation", "Xbox", "PC", "Mobile"] as const;
export const championshipStatus = ["preparation", "en_cours", "termine"] as const;
export const matchStatus = ["programme", "termine", "litige"] as const;
export const championshipType = ["championnat", "poules"] as const;

// === USERS ===
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  role: text("role", { enum: userRoles }).default("joueur").notNull(),
  platform: text("platform", { enum: platforms }).notNull(),
  team: text("team"), // Équipe préférée
  efootballCode: text("efootball_code").notNull(), // Hashé
  createdAt: timestamp("created_at").defaultNow(),
});

export const usersRelations = relations(users, ({ many }) => ({
  organizedChampionships: many(championships),
  participations: many(championshipPlayers),
  matchesAsHome: many(matches, { relationName: "homePlayer" }),
  matchesAsAway: many(matches, { relationName: "awayPlayer" }),
}));

// === CHAMPIONSHIPS ===
export const championships = pgTable("championships", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  type: text("type", { enum: championshipType }).notNull(),
  status: text("status", { enum: championshipStatus }).default("preparation").notNull(),
  maxPlayers: integer("max_players").notNull(),
  organizerId: integer("organizer_id").notNull(),
  inviteCode: varchar("invite_code", { length: 8 }).unique(), // Code à 8 caractères
  isPublic: boolean("is_public").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const championshipsRelations = relations(championships, ({ one, many }) => ({
  organizer: one(users, {
    fields: [championships.organizerId],
    references: [users.id],
  }),
  players: many(championshipPlayers),
  matches: many(matches),
  invitations: many(invitations),
}));

// === CHAMPIONSHIP PLAYERS (Join table) ===
export const championshipPlayers = pgTable("championship_players", {
  championshipId: integer("championship_id").notNull(),
  userId: integer("user_id").notNull(),
  joinedAt: timestamp("joined_at").defaultNow(),
}, (t) => ({
  pk: primaryKey({ columns: [t.championshipId, t.userId] }),
}));

export const championshipPlayersRelations = relations(championshipPlayers, ({ one }) => ({
  championship: one(championships, {
    fields: [championshipPlayers.championshipId],
    references: [championships.id],
  }),
  user: one(users, {
    fields: [championshipPlayers.userId],
    references: [users.id],
  }),
}));

// === INVITATIONS (Link-based) ===
export const invitations = pgTable("invitations", {
  id: serial("id").primaryKey(),
  championshipId: integer("championship_id").notNull(),
  token: text("token").notNull().unique(), // UUID ou hash
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const invitationsRelations = relations(invitations, ({ one }) => ({
  championship: one(championships, {
    fields: [invitations.championshipId],
    references: [championships.id],
  }),
}));

// === MATCHES ===
export const matches = pgTable("matches", {
  id: serial("id").primaryKey(),
  championshipId: integer("championship_id").notNull(),
  round: integer("round").notNull(),
  homePlayerId: integer("home_player_id").notNull(),
  awayPlayerId: integer("away_player_id").notNull(),
  scoreHome: integer("score_home"),
  scoreAway: integer("score_away"),
  status: text("status", { enum: matchStatus }).default("programme").notNull(),
  playedAt: timestamp("played_at"),
});

export const matchesRelations = relations(matches, ({ one }) => ({
  championship: one(championships, {
    fields: [matches.championshipId],
    references: [championships.id],
  }),
  homePlayer: one(users, {
    fields: [matches.homePlayerId],
    references: [users.id],
    relationName: "homePlayer",
  }),
  awayPlayer: one(users, {
    fields: [matches.awayPlayerId],
    references: [users.id],
    relationName: "awayPlayer",
  }),
}));

// === ZOD SCHEMAS ===

// User
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

// Championship
export const insertChampionshipSchema = createInsertSchema(championships).omit({
  id: true,
  organizerId: true, // Défini par la session
  inviteCode: true, // Généré côté backend
  createdAt: true,
});

// Invitation
export const insertInvitationSchema = createInsertSchema(invitations).omit({
  id: true,
  createdAt: true,
});

// Match Update (Scores)
export const updateMatchSchema = z.object({
  scoreHome: z.number().min(0),
  scoreAway: z.number().min(0),
  status: z.enum(matchStatus),
});

// === TYPES ===
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Championship = typeof championships.$inferSelect;
export type InsertChampionship = z.infer<typeof insertChampionshipSchema>;
export type Match = typeof matches.$inferSelect;
export type Invitation = typeof invitations.$inferSelect;
