import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useJoinByCode } from "@/hooks/use-championships";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Gamepad2 } from "lucide-react";

const joinSchema = z.object({
  code: z.string().length(8, "Le code doit faire exactement 8 caractères").toUpperCase(),
});

export default function Join() {
  const { mutateAsync: joinChampionship, isPending } = useJoinByCode();
  const [, setLocation] = useLocation();

  const form = useForm({
    resolver: zodResolver(joinSchema),
    defaultValues: { code: "" },
  });

  const onSubmit = async (data: { code: string }) => {
    try {
      const res = await joinChampionship(data.code);
      setLocation(`/championships/${res.championshipId}`);
    } catch (error) {
      // Error handled by hook
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[80vh]">
      <Card className="w-full max-w-md glass-card neon-border border-secondary/30">
        <CardHeader className="text-center space-y-2">
          <div className="w-12 h-12 bg-secondary/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <Gamepad2 className="w-6 h-6 text-secondary" />
          </div>
          <CardTitle className="text-2xl font-display uppercase tracking-wider">Rejoindre une Ligue</CardTitle>
          <CardDescription>Entrez le code de tournoi à 8 caractères fourni par l'organisateur.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="code"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Code du Tournoi</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="ex. A1B2C3D4" 
                        {...field} 
                        className="text-center text-2xl tracking-[0.5em] font-mono uppercase bg-background/50 h-14"
                        onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                        maxLength={8}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button 
                type="submit" 
                className="w-full bg-secondary hover:bg-secondary/90 text-white font-bold h-12"
                disabled={isPending}
              >
                {isPending ? "Rejoint..." : "ENTRER DANS LE TOURNOI"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
