import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type InsertChampionship } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

// === CHAMPIONSHIPS ===

export function useChampionships() {
  return useQuery({
    queryKey: [api.championships.list.path],
    queryFn: async () => {
      const res = await fetch(api.championships.list.path);
      if (!res.ok) throw new Error("Échec de la récupération des championnats");
      return await res.json();
    },
  });
}

export function useChampionship(id: number) {
  return useQuery({
    queryKey: [api.championships.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.championships.get.path, { id });
      const res = await fetch(url);
      if (!res.ok) throw new Error("Échec de la récupération des détails du championnat");
      return await res.json();
    },
    enabled: !!id,
  });
}

export function useCreateChampionship() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: InsertChampionship) => {
      const res = await fetch(api.championships.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Échec de la création du championnat");
      }
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.championships.list.path] });
      toast({ title: "Succès", description: "Championnat créé avec succès" });
    },
    onError: (error: Error) => {
      toast({ title: "Erreur", description: error.message, variant: "destructive" });
    },
  });
}

// === INVITATIONS ===

export function useGenerateInvite() {
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async (championshipId: number) => {
      const url = buildUrl(api.championships.generateInvite.path, { id: championshipId });
      const res = await fetch(url, { method: "POST" });
      if (!res.ok) throw new Error("Échec de la génération de l'invitation");
      return await res.json();
    },
    onSuccess: (data) => {
      navigator.clipboard.writeText(data.code);
      toast({ title: "Code d'invitation copié !", description: `Code : ${data.code}` });
    },
  });
}

export function useJoinByCode() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (code: string) => {
      const res = await fetch(api.championships.joinByCode.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Échec de l'adhésion au championnat");
      }
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.championships.list.path] });
      toast({ title: "Rejoint !", description: "Vous avez rejoint le championnat avec succès." });
    },
    onError: (error: Error) => {
      toast({ title: "Erreur", description: error.message, variant: "destructive" });
    },
  });
}

// === MATCHES ===

export function useUpdateMatch() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, ...data }: { id: number, scoreHome: number, scoreAway: number, status: "programme" | "termine" | "litige" }) => {
      const url = buildUrl(api.matches.update.path, { id });
      const res = await fetch(url, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Échec de la mise à jour du match");
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.championships.get.path] });
      toast({ title: "Match mis à jour", description: "Score enregistré avec succès." });
    },
    onError: () => {
      toast({ title: "Erreur", description: "Échec de la mise à jour du match", variant: "destructive" });
    },
  });
}
