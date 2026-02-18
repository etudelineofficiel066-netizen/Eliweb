import { storage } from "./storage";
import { hashPassword } from "./auth";

export async function seed() {
  const existingUser = await storage.getUserByUsername("admin");
  if (!existingUser) {
    const password = await hashPassword("admin123");
    const admin = await storage.createUser({
      username: "admin",
      password,
      role: "admin",
      platform: "PC",
      efootballCode: await hashPassword("CODE1234"),
    });
    console.log("Admin user created");

    const organizer = await storage.createUser({
      username: "organizer",
      password: await hashPassword("org123"),
      role: "organizer",
      platform: "PlayStation",
      efootballCode: await hashPassword("ORGCODE"),
    });
    console.log("Organizer created");

    const player1 = await storage.createUser({
      username: "player1",
      password: await hashPassword("player123"),
      role: "player",
      platform: "Xbox",
      efootballCode: await hashPassword("P1CODE"),
    });
    console.log("Player 1 created");
    
    // Create a championship
    const champ = await storage.createChampionship({
      name: "eLiga Season 1",
      description: "First official season",
      type: "round-robin",
      status: "preparation",
      maxPlayers: 16,
      organizerId: organizer.id,
      inviteCode: "ELIGA001",
      isPublic: true,
    });
    console.log("Championship created");
  }
}

seed().catch(console.error);
