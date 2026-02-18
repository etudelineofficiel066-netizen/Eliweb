import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCreateChampionship } from "@/hooks/use-championships";
import { insertChampionshipSchema, championshipType } from "@shared/schema";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useLocation } from "wouter";
import { ArrowLeft, Rocket } from "lucide-react";
import { Link } from "wouter";

export default function CreateChampionship() {
  const { mutateAsync: createChampionship, isPending } = useCreateChampionship();
  const [, setLocation] = useLocation();

  const form = useForm({
    resolver: zodResolver(insertChampionshipSchema),
    defaultValues: {
      name: "",
      description: "",
      type: "championnat",
      maxPlayers: 8,
      isPublic: true,
      status: "preparation",
    },
  });

  const onSubmit = async (data: any) => {
    try {
      await createChampionship(data);
      setLocation("/dashboard");
    } catch (error) {
      // Error handled by hook toast
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/dashboard">
          <Button variant="ghost" size="icon" className="rounded-full">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-display font-bold">Créer un Tournoi</h1>
          <p className="text-muted-foreground">Configurez les paramètres de votre ligue et invitez des joueurs</p>
        </div>
      </div>

      <Card className="glass-card neon-border border-primary/20">
        <CardHeader>
          <CardTitle>Détails du Tournoi</CardTitle>
          <CardDescription>Configurez les règles de base pour votre championnat</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nom du Tournoi</FormLabel>
                    <FormControl>
                      <Input placeholder="ex. Sunday Pro League Saison 1" {...field} className="text-lg bg-background/50" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Format</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-background/50">
                            <SelectValue placeholder="Sélectionner le format" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {championshipType.map((t) => (
                            <SelectItem key={t} value={t} className="capitalize">{t.replace('_', ' ')}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormDescription>Le format Championnat crée un classement où tout le monde s'affronte.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="maxPlayers"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Joueurs Max</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          {...field} 
                          onChange={e => field.onChange(parseInt(e.target.value))}
                          min={2}
                          max={32}
                          className="bg-background/50"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description (Optionnel)</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Règles, récompenses, planning..." 
                        className="min-h-[100px] bg-background/50 resize-none" 
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="pt-4">
                <Button 
                  type="submit" 
                  className="w-full h-12 text-lg font-bold bg-gradient-to-r from-primary to-primary/80 hover:to-primary"
                  disabled={isPending}
                >
                  {isPending ? (
                    "Création..."
                  ) : (
                    <span className="flex items-center gap-2">
                      <Rocket className="w-5 h-5" />
                      Lancer le Tournoi
                    </span>
                  )}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
