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
      if (!res.ok) throw new Error("Failed to fetch championships");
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
      if (!res.ok) throw new Error("Failed to fetch championship details");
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
        throw new Error(error.message || "Failed to create championship");
      }
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.championships.list.path] });
      toast({ title: "Success", description: "Championship created successfully" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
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
      if (!res.ok) throw new Error("Failed to generate invite");
      return await res.json();
    },
    onSuccess: (data) => {
      navigator.clipboard.writeText(data.code);
      toast({ title: "Invite Code Copied!", description: `Code: ${data.code}` });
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
        throw new Error(error.message || "Failed to join championship");
      }
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.championships.list.path] });
      toast({ title: "Joined!", description: "You have successfully joined the championship." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });
}

// === MATCHES ===

export function useUpdateMatch() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, ...data }: { id: number, scoreHome: number, scoreAway: number, status: "scheduled" | "completed" | "disputed" }) => {
      const url = buildUrl(api.matches.update.path, { id });
      const res = await fetch(url, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to update match");
      return await res.json();
    },
    onSuccess: (_, variables) => {
      // Invalidate the specific championship to refresh standings and match list
      // We don't have championshipId easily here unless passed, so we might need to be broader or pass it
      queryClient.invalidateQueries({ queryKey: [api.championships.get.path] });
      toast({ title: "Match Updated", description: "Score recorded successfully." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update match", variant: "destructive" });
    },
  });
}
