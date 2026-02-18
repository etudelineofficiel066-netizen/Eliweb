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
    console.log("Admin créé");

    const organizer = await storage.createUser({
      username: "organizer",
      password: await hashPassword("org123"),
      role: "organisateur",
      platform: "PlayStation",
      efootballCode: await hashPassword("ORGCODE"),
    });
    console.log("Organisateur créé");

    const player1 = await storage.createUser({
      username: "player1",
      password: await hashPassword("player123"),
      role: "joueur",
      platform: "Xbox",
      efootballCode: await hashPassword("P1CODE"),
    });
    console.log("Joueur 1 créé");
    
    // Créer un championnat
    const champ = await storage.createChampionship({
      name: "eLiga Saison 1",
      description: "Première saison officielle",
      type: "championnat",
      status: "preparation",
      maxPlayers: 16,
      organizerId: organizer.id,
      inviteCode: "ELIGA001",
      isPublic: true,
    });
    console.log("Championnat créé");
  }
}

seed().catch(console.error);
