import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Trophy, LogOut, User, Menu, X } from "lucide-react";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

export function Navigation() {
  const { user, logoutMutation } = useAuth();
  const [location] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  if (!user) return null;

  const isActive = (path: string) => location === path;

  const NavItem = ({ href, children }: { href: string; children: React.ReactNode }) => (
    <Link href={href}>
      <div
        className={`
          px-4 py-2 rounded-md transition-all duration-200 font-display uppercase tracking-wide cursor-pointer text-sm
          ${isActive(href) 
            ? "text-primary bg-primary/10 border border-primary/20 shadow-[0_0_15px_rgba(6,182,212,0.15)]" 
            : "text-muted-foreground hover:text-foreground hover:bg-white/5"}
        `}
      >
        {children}
      </div>
    </Link>
  );

  return (
    <nav className="border-b border-border/40 bg-background/80 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/">
            <div className="flex items-center gap-2 cursor-pointer group">
              <div className="relative">
                <Trophy className="h-8 w-8 text-primary group-hover:drop-shadow-[0_0_8px_rgba(6,182,212,0.8)] transition-all" />
              </div>
              <span className="font-display font-bold text-2xl tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-white to-white/70">
                eLIGA
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-6">
            <NavItem href="/">Tableau de bord</NavItem>
            <NavItem href="/create">Créer</NavItem>
            <NavItem href="/join">Rejoindre</NavItem>
            
            <div className="h-6 w-px bg-border/50 mx-2" />
            
            <div className="flex items-center gap-4">
              <div className="flex flex-col items-end">
                <span className="text-sm font-semibold text-foreground leading-none">{user.username}</span>
                <span className="text-xs text-muted-foreground">{user.platform}</span>
              </div>
              <Button 
                variant="ghost" 
                size="icon"
                onClick={() => logoutMutation.mutate()}
                className="hover:text-destructive hover:bg-destructive/10"
              >
                <LogOut className="h-5 w-5" />
              </Button>
            </div>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <Button variant="ghost" size="icon" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
              {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden border-t border-border/40 bg-background overflow-hidden"
          >
            <div className="px-4 py-6 space-y-4">
              <Link href="/" onClick={() => setIsMobileMenuOpen(false)}>
                <div className="block py-3 px-4 rounded-lg bg-card/50 text-center font-display uppercase tracking-wider text-sm">Tableau de bord</div>
              </Link>
              <Link href="/create" onClick={() => setIsMobileMenuOpen(false)}>
                <div className="block py-3 px-4 rounded-lg bg-card/50 text-center font-display uppercase tracking-wider text-sm">Créer un Tournoi</div>
              </Link>
              <Link href="/join" onClick={() => setIsMobileMenuOpen(false)}>
                <div className="block py-3 px-4 rounded-lg bg-card/50 text-center font-display uppercase tracking-wider text-sm">Rejoindre un Tournoi</div>
              </Link>
              <Button 
                variant="destructive" 
                className="w-full mt-4"
                onClick={() => {
                  logoutMutation.mutate();
                  setIsMobileMenuOpen(false);
                }}
              >
                Déconnexion
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
