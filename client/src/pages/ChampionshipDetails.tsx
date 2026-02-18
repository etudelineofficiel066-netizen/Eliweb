import { useParams } from "wouter";
import { useChampionship, useGenerateInvite, useUpdateMatch } from "@/hooks/use-championships";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Share2, CalendarDays, ListOrdered, ShieldAlert } from "lucide-react";
import { useState } from "react";
import { Match, User } from "@shared/schema";

export default function ChampionshipDetails() {
  const { id } = useParams();
  const champId = parseInt(id!);
  const { data: details, isLoading } = useChampionship(champId);
  const { user } = useAuth();
  const { mutate: generateInvite } = useGenerateInvite();

  if (isLoading || !details) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  const { players, matches, ...championship } = details;
  const isOrganizer = user?.id === championship.organizerId;

  // Calculate Standings
  const standings = players.map(player => {
    let played = 0, won = 0, drawn = 0, lost = 0, gf = 0, ga = 0;
    
    matches.filter(m => m.status === "termine" && (m.homePlayerId === player.id || m.awayPlayerId === player.id)).forEach(m => {
      played++;
      const isHome = m.homePlayerId === player.id;
      const myScore = isHome ? m.scoreHome : m.scoreAway;
      const oppScore = isHome ? m.scoreAway : m.scoreHome;

      if ((myScore ?? 0) > (oppScore ?? 0)) won++;
      else if ((myScore ?? 0) === (oppScore ?? 0)) drawn++;
      else lost++;

      gf += myScore ?? 0;
      ga += oppScore ?? 0;
    });

    return {
      ...player,
      played, won, drawn, lost, gf, ga,
      gd: gf - ga,
      points: (won * 3) + (drawn * 1)
    };
  }).sort((a, b) => b.points - a.points || b.gd - a.gd || b.gf - a.gf);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      
      {/* Header */}
      <div className="relative rounded-2xl overflow-hidden bg-card border border-white/5 p-8">
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <h1 className="text-9xl font-display font-black text-white">{championship.name[0]}</h1>
        </div>
        
        <div className="relative z-10">
          <div className="flex flex-col md:flex-row justify-between gap-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <Badge variant="outline" className="border-primary/50 text-primary uppercase tracking-widest text-xs">
                  {championship.status.replace('_', ' ')}
                </Badge>
                <Badge className="bg-white/10 hover:bg-white/20 text-white">
                  {championship.type.replace('_', ' ')}
                </Badge>
              </div>
              <h1 className="text-4xl md:text-5xl font-display font-bold text-white mb-2">{championship.name}</h1>
              <p className="text-muted-foreground max-w-2xl">{championship.description}</p>
            </div>

            {isOrganizer && championship.status === "preparation" && (
              <Button 
                onClick={() => generateInvite(champId)}
                className="bg-secondary text-white hover:bg-secondary/90 shadow-lg shadow-secondary/20"
              >
                <Share2 className="w-4 h-4 mr-2" />
                Inviter des Joueurs
              </Button>
            )}
          </div>
        </div>
      </div>

      <Tabs defaultValue="standings" className="space-y-6">
        <TabsList className="bg-card/50 border border-white/5 p-1">
          <TabsTrigger value="standings" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            <ListOrdered className="w-4 h-4 mr-2" />
            Classement
          </TabsTrigger>
          <TabsTrigger value="matches" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            <CalendarDays className="w-4 h-4 mr-2" />
            Matchs
          </TabsTrigger>
        </TabsList>

        <TabsContent value="standings">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Classement de la Ligue</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/10 text-left text-muted-foreground font-display text-xs uppercase tracking-wider">
                      <th className="py-3 pl-4 w-10">#</th>
                      <th className="py-3">Joueur / Équipe</th>
                      <th className="py-3 text-center w-12">MJ</th>
                      <th className="py-3 text-center w-12 hidden sm:table-cell">G</th>
                      <th className="py-3 text-center w-12 hidden sm:table-cell">N</th>
                      <th className="py-3 text-center w-12 hidden sm:table-cell">P</th>
                      <th className="py-3 text-center w-16 hidden md:table-cell">Diff</th>
                      <th className="py-3 pr-4 text-right w-16 font-bold text-white">PTS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {standings.map((team, index) => (
                      <tr key={team.id} className="hover:bg-white/5 transition-colors">
                        <td className="py-4 pl-4 font-mono text-muted-foreground">{index + 1}</td>
                        <td className="py-4">
                          <div className="font-semibold text-white">{team.username}</div>
                          <div className="text-xs text-muted-foreground">{team.team || "Sans Équipe"}</div>
                        </td>
                        <td className="py-4 text-center text-white/80">{team.played}</td>
                        <td className="py-4 text-center hidden sm:table-cell text-green-400/80">{team.won}</td>
                        <td className="py-4 text-center hidden sm:table-cell text-yellow-400/80">{team.drawn}</td>
                        <td className="py-4 text-center hidden sm:table-cell text-red-400/80">{team.lost}</td>
                        <td className="py-4 text-center hidden md:table-cell text-muted-foreground">{team.gd > 0 ? `+${team.gd}` : team.gd}</td>
                        <td className="py-4 pr-4 text-right font-display font-bold text-lg text-primary">{team.points}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="matches">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {matches.length === 0 ? (
              <div className="col-span-full text-center py-12 text-muted-foreground">
                Aucun match programmé pour le moment.
              </div>
            ) : (
              matches.map((match) => {
                const homeUser = players.find(p => p.id === match.homePlayerId);
                const awayUser = players.find(p => p.id === match.awayPlayerId);
                const isParticipant = user?.id === match.homePlayerId || user?.id === match.awayPlayerId;
                const canEdit = (isParticipant || isOrganizer) && match.status !== "termine";

                return (
                  <MatchCard 
                    key={match.id} 
                    match={match} 
                    home={homeUser} 
                    away={awayUser} 
                    canEdit={canEdit} 
                  />
                );
              })
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function MatchCard({ match, home, away, canEdit }: { match: Match, home?: User, away?: User, canEdit: boolean }) {
  const [isOpen, setIsOpen] = useState(false);
  const { mutate: updateMatch } = useUpdateMatch();
  const [scores, setScores] = useState({ home: match.scoreHome || 0, away: match.scoreAway || 0 });

  const handleUpdate = () => {
    updateMatch({
      id: match.id,
      scoreHome: scores.home,
      scoreAway: scores.away,
      status: "termine"
    });
    setIsOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <Card className="bg-card/40 border-white/5 hover:bg-card/60 transition-colors">
        <CardContent className="p-4">
          <div className="flex justify-between items-center text-xs text-muted-foreground mb-4 font-mono uppercase tracking-wider">
            <span>Journée {match.round}</span>
            <Badge variant="outline" className={`
              ${match.status === 'termine' ? 'border-green-500/50 text-green-500' : 
                match.status === 'litige' ? 'border-red-500/50 text-red-500' : 'border-white/10'}
            `}>
              {match.status.replace('_', ' ')}
            </Badge>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex-1 text-center">
              <div className="font-bold text-sm truncate px-1">{home?.username}</div>
              <div className="text-xs text-muted-foreground truncate px-1">{home?.team}</div>
            </div>
            
            <div className="mx-2 flex flex-col items-center">
              <div className="bg-background/50 px-3 py-1 rounded text-xl font-display font-bold tracking-widest border border-white/10">
                {match.status === 'termine' 
                  ? `${match.scoreHome} - ${match.scoreAway}` 
                  : "VS"}
              </div>
            </div>

            <div className="flex-1 text-center">
              <div className="font-bold text-sm truncate px-1">{away?.username}</div>
              <div className="text-xs text-muted-foreground truncate px-1">{away?.team}</div>
            </div>
          </div>

          {canEdit && (
            <div className="mt-4 pt-4 border-t border-white/5 text-center">
              <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="w-full h-8 text-xs border-dashed border-primary/30 text-primary hover:bg-primary/10">
                  Reporter le Score
                </Button>
              </DialogTrigger>
            </div>
          )}
        </CardContent>
      </Card>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Reporter le Résultat du Match</DialogTitle>
        </DialogHeader>
        <div className="flex items-center justify-center gap-6 py-6">
          <div className="text-center">
            <Label className="mb-2 block">{home?.username}</Label>
            <Input 
              type="number" 
              min={0} 
              className="w-20 text-center text-2xl" 
              value={scores.home} 
              onChange={e => setScores(s => ({...s, home: parseInt(e.target.value)}))}
            />
          </div>
          <span className="text-2xl font-bold text-muted-foreground">-</span>
          <div className="text-center">
            <Label className="mb-2 block">{away?.username}</Label>
            <Input 
              type="number" 
              min={0} 
              className="w-20 text-center text-2xl" 
              value={scores.away} 
              onChange={e => setScores(s => ({...s, away: parseInt(e.target.value)}))}
            />
          </div>
        </div>
        <Button onClick={handleUpdate} className="w-full bg-primary text-primary-foreground font-bold">
          Soumettre le Résultat
        </Button>
      </DialogContent>
    </Dialog>
  );
}
