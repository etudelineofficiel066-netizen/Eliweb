import { db } from "./db";
import { 
  users, championships, championshipPlayers, matches, invitations,
  type User, type InsertUser, type Championship, type InsertChampionship,
  type Match, type Invitation
} from "@shared/schema";
import { eq, and, desc } from "drizzle-orm";

export interface IStorage {
  // User
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Championship
  getChampionship(id: number): Promise<Championship | undefined>;
  listChampionships(): Promise<Championship[]>;
  createChampionship(championship: InsertChampionship): Promise<Championship>;
  joinChampionship(championshipId: number, userId: number): Promise<void>;
  getChampionshipPlayers(championshipId: number): Promise<User[]>;
  updateChampionshipStatus(id: number, status: string): Promise<void>;
  getChampionshipByInviteCode(code: string): Promise<Championship | undefined>;

  // Matches
  createMatch(match: { championshipId: number, round: number, homePlayerId: number, awayPlayerId: number }): Promise<Match>;
  getMatchesByChampionship(championshipId: number): Promise<Match[]>;
  updateMatch(id: number, scoreHome: number, scoreAway: number, status: string): Promise<Match>;
  getMatch(id: number): Promise<Match | undefined>;

  // Invitation
  createInvitation(invitation: { championshipId: number, token: string, expiresAt?: Date }): Promise<Invitation>;
  getInvitation(token: string): Promise<Invitation | undefined>;
}

export class DatabaseStorage implements IStorage {
  // User
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  // Championship
  async getChampionship(id: number): Promise<Championship | undefined> {
    const [champ] = await db.select().from(championships).where(eq(championships.id, id));
    return champ;
  }

  async listChampionships(): Promise<Championship[]> {
    return db.select().from(championships).orderBy(desc(championships.createdAt));
  }

  async createChampionship(insertChampionship: InsertChampionship): Promise<Championship> {
    const [champ] = await db.insert(championships).values(insertChampionship).returning();
    return champ;
  }

  async joinChampionship(championshipId: number, userId: number): Promise<void> {
    await db.insert(championshipPlayers).values({ championshipId, userId }).onConflictDoNothing();
  }

  async getChampionshipPlayers(championshipId: number): Promise<User[]> {
    const result = await db
      .select({ user: users })
      .from(championshipPlayers)
      .innerJoin(users, eq(championshipPlayers.userId, users.id))
      .where(eq(championshipPlayers.championshipId, championshipId));
    return result.map(r => r.user);
  }

  async updateChampionshipStatus(id: number, status: string): Promise<void> {
    await db.update(championships).set({ status: status as any }).where(eq(championships.id, id));
  }

  async getChampionshipByInviteCode(code: string): Promise<Championship | undefined> {
    const [champ] = await db.select().from(championships).where(eq(championships.inviteCode, code));
    return champ;
  }

  // Matches
  async createMatch(matchData: { championshipId: number, round: number, homePlayerId: number, awayPlayerId: number }): Promise<Match> {
    const [match] = await db.insert(matches).values(matchData).returning();
    return match;
  }

  async getMatchesByChampionship(championshipId: number): Promise<Match[]> {
    return db.select().from(matches).where(eq(matches.championshipId, championshipId));
  }

  async updateMatch(id: number, scoreHome: number, scoreAway: number, status: string): Promise<Match> {
    const [match] = await db.update(matches)
      .set({ scoreHome, scoreAway, status: status as any, playedAt: new Date() })
      .where(eq(matches.id, id))
      .returning();
    return match;
  }

  async getMatch(id: number): Promise<Match | undefined> {
    const [match] = await db.select().from(matches).where(eq(matches.id, id));
    return match;
  }

  // Invitation
  async createInvitation(invitationData: { championshipId: number, token: string, expiresAt?: Date }): Promise<Invitation> {
    const [invite] = await db.insert(invitations).values(invitationData).returning();
    return invite;
  }

  async getInvitation(token: string): Promise<Invitation | undefined> {
    const [invite] = await db.select().from(invitations).where(eq(invitations.token, token));
    return invite;
  }
}

export const storage = new DatabaseStorage();
