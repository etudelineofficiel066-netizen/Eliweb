import { useAuth } from "@/hooks/use-auth";
import { useChampionships } from "@/hooks/use-championships";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus, Users, Calendar, ArrowRight, Loader2 } from "lucide-react";
import { Link } from "wouter";
import { motion } from "framer-motion";

export default function Dashboard() {
  const { user } = useAuth();
  const { data: championships, isLoading } = useChampionships();

  if (isLoading) {
    return (
      <div className="flex h-[calc(100vh-4rem)] items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  const activeChampionships = championships?.filter(c => c.status === "en_cours") || [];
  const otherChampionships = championships?.filter(c => c.status !== "en_cours") || [];

  return (
    <div className="space-y-8 pb-12">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-white/5 pb-8">
        <div>
          <h1 className="text-4xl font-display font-bold text-white mb-2">Mon Tableau de Bord</h1>
          <p className="text-muted-foreground text-lg">
            Bon retour, <span className="text-primary font-semibold">{user?.username}</span>. Prêt à concourir ?
          </p>
        </div>
        <div className="flex gap-4">
          <Link href="/join">
            <Button variant="outline" className="gap-2 border-primary/20 hover:border-primary text-primary hover:text-primary hover:bg-primary/10">
              <Users className="w-4 h-4" />
              Rejoindre une Ligue
            </Button>
          </Link>
          <Link href="/create">
            <Button className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90">
              <Plus className="w-4 h-4" />
              Créer une Ligue
            </Button>
          </Link>
        </div>
      </div>

      {/* Active Championships */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-1 h-6 bg-primary rounded-full" />
          <h2 className="text-2xl font-display font-semibold">Tournois en cours</h2>
        </div>

        {activeChampionships.length === 0 ? (
          <Card className="border-dashed border-2 border-muted bg-transparent">
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
              <div className="p-4 rounded-full bg-muted mb-4">
                <Calendar className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Aucun tournoi actif</h3>
              <p className="text-muted-foreground mb-6 max-w-sm">
                Vous ne participez à aucun tournoi actif pour le moment. Rejoignez-en un ou créez le vôtre !
              </p>
              <Link href="/create">
                <Button>Commencer</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeChampionships.map((champ, i) => (
              <motion.div
                key={champ.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <Link href={`/championships/${champ.id}`}>
                  <Card className="h-full glass-card hover:border-primary/50 transition-all cursor-pointer group flex flex-col">
                    <CardHeader>
                      <div className="flex justify-between items-start mb-2">
                        <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 uppercase text-[10px] tracking-wider">
                          Actif
                        </Badge>
                        <Badge variant="secondary" className="bg-secondary/10 text-secondary border-secondary/20">
                          {champ.type}
                        </Badge>
                      </div>
                      <CardTitle className="text-xl font-display group-hover:text-primary transition-colors">
                        {champ.name}
                      </CardTitle>
                      <CardDescription className="line-clamp-2">
                        {champ.description || "Aucune description fournie."}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="flex-grow">
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Users className="w-4 h-4" />
                          <span>{champ.maxPlayers} Joueurs</span>
                        </div>
                      </div>
                    </CardContent>
                    <CardFooter className="border-t border-white/5 pt-4">
                      <div className="w-full flex justify-between items-center text-sm font-medium text-primary">
                        <span>Voir le Classement</span>
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </CardFooter>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* Past/Prep Championships */}
      {otherChampionships.length > 0 && (
        <section className="space-y-4 pt-8">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-1 h-6 bg-muted rounded-full" />
            <h2 className="text-2xl font-display font-semibold text-muted-foreground">Autres Tournois</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {otherChampionships.map((champ) => (
              <Link href={`/championships/${champ.id}`} key={champ.id}>
                <Card className="h-full bg-card/40 border-white/5 hover:bg-card/60 transition-colors cursor-pointer opacity-80 hover:opacity-100">
                  <CardHeader className="pb-3">
                    <div className="flex justify-between mb-2">
                      <Badge variant="outline" className={champ.status === "termine" ? "text-muted-foreground" : "text-yellow-500 border-yellow-500/30 bg-yellow-500/10"}>
                        {champ.status.replace('_', ' ')}
                      </Badge>
                    </div>
                    <CardTitle className="text-lg">{champ.name}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      {new Date(champ.createdAt!).toLocaleDateString('fr-FR')}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
