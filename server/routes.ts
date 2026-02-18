import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth } from "./auth";
import { api } from "@shared/routes";
import { z } from "zod";
import { randomBytes } from "crypto";

export async function registerRoutes(httpServer: Server, app: Express): Promise<Server> {
  setupAuth(app, storage);

  // === CHAMPIONSHIPS ===

  app.get(api.championships.list.path, async (req, res) => {
    const championships = await storage.listChampionships();
    res.json(championships);
  });

  app.get(api.championships.get.path, async (req, res) => {
    const id = parseInt(req.params.id);
    const championship = await storage.getChampionship(id);
    if (!championship) return res.status(404).json({ message: "Championnat non trouvé" });

    const players = await storage.getChampionshipPlayers(id);
    const matches = await storage.getMatchesByChampionship(id);

    res.json({ ...championship, players, matches });
  });

  app.post(api.championships.create.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    
    try {
      const input = api.championships.create.input.parse(req.body);
      
      // Generate unique 8-char invite code
      let inviteCode = randomBytes(4).toString("hex").toUpperCase();
      let existing = await storage.getChampionshipByInviteCode(inviteCode);
      while (existing) {
        inviteCode = randomBytes(4).toString("hex").toUpperCase();
        existing = await storage.getChampionshipByInviteCode(inviteCode);
      }

      const championship = await storage.createChampionship({
        ...input,
        organizerId: (req.user as any).id,
        inviteCode,
      });

      // Organizer automatically joins? Maybe not if they are just organizing. 
      // Let's assume they might be a player too, but we won't force it here.

      res.status(201).json(championship);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Erreur Interne du Serveur" });
    }
  });

  // Generate Invite Link
  app.post(api.championships.generateInvite.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const championshipId = parseInt(req.params.id);
    const championship = await storage.getChampionship(championshipId);

    if (!championship) return res.status(404).json({ message: "Non trouvé" });
    if (championship.organizerId !== (req.user as any).id) {
      return res.status(403).json({ message: "Seul l'organisateur peut générer des invitations" });
    }

    const token = randomBytes(16).toString("hex");
    await storage.createInvitation({ championshipId, token });

    res.json({ 
      link: `/join/${token}`, // Frontend route
      code: championship.inviteCode 
    });
  });

  // Join by Code
  app.post(api.championships.joinByCode.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const { code } = req.body;
    
    const championship = await storage.getChampionshipByInviteCode(code);
    if (!championship) return res.status(404).json({ message: "Code invalide" });
    
    if (championship.status !== "preparation") {
      return res.status(400).json({ message: "Le championnat a déjà commencé ou est terminé" });
    }

    const players = await storage.getChampionshipPlayers(championship.id);
    if (players.length >= championship.maxPlayers) {
      return res.status(400).json({ message: "Le championnat est complet" });
    }

    await storage.joinChampionship(championship.id, (req.user as any).id);
    
    // Check if full to auto-start or generate matches? 
    // For now, just join. Organizer starts manually usually.

    res.json({ message: "Rejoint avec succès", championshipId: championship.id });
  });

  // === MATCHES ===

  app.patch(api.matches.update.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const matchId = parseInt(req.params.id);
    const match = await storage.getMatch(matchId);
    
    if (!match) return res.status(404).json({ message: "Match non trouvé" });

    // Allow players involved or organizer to update?
    // Simplified: Allow players involved to "report" score.
    const userId = (req.user as any).id;
    const championship = await storage.getChampionship(match.championshipId);
    
    if (match.homePlayerId !== userId && match.awayPlayerId !== userId && championship?.organizerId !== userId) {
      return res.status(403).json({ message: "Non autorisé à mettre à jour ce match" });
    }

    const input = api.matches.update.input.parse(req.body);
    const updated = await storage.updateMatch(matchId, input.scoreHome, input.scoreAway, input.status);
    
    res.json(updated);
  });

  return httpServer;
}
