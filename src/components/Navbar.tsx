import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Search, Menu, X, LogOut, User, Users, Shield } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Logo } from "./Logo";
import { cn } from "@/lib/utils";
const links = [{ label: "Discover", href: "/" }, { label: "Movies", href: "/movies" }, { label: "K-drama", href: "/kdrama" }, { label: "Western", href: "/western" }, { label: "Live TV", href: "/live-tv" }];
export const Navbar = () => {
  const [signedIn, setSignedIn] = useState(false);
  const [admin, setAdmin] = useState(false);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState(false);
  const [query, setQuery] = useState("");
  const location = useLocation(); const navigate = useNavigate();
  useEffect(() => {
    const refresh = async () => { const { data: { user } } = await supabase.auth.getUser(); setSignedIn(!!user); if (user) { const { data } = await supabase.rpc("has_role", { _user_id: user.id, _role: "admin" }); setAdmin(!!data); } else setAdmin(false); };
    void refresh();
    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => { setTimeout(() => void refresh(), 0); });
    return () => subscription.unsubscribe();
  }, []);
  useEffect(() => { setOpen(false); setSearch(false); }, [location.pathname]);
  return <header className="fixed inset-x-0 top-0 z-50 border-b border-border/40 bg-background/85 backdrop-blur-xl">
    <nav aria-label="Main navigation" className="flex h-20 items-center justify-between gap-5 px-5 md:px-10 lg:px-16">
      <Link to="/" aria-label="#korea1234 home"><Logo size="sm" /></Link>
      <div className="hidden lg:flex h-full items-center gap-7">{links.map(l => <Link key={l.href} to={l.href} className={cn("relative flex h-full items-center text-sm font-medium transition-colors", location.pathname === l.href ? "text-foreground after:absolute after:bottom-0 after:inset-x-0 after:h-0.5 after:bg-primary" : "text-muted-foreground hover:text-foreground")}>{l.label}</Link>)}</div>
      <div className="flex items-center gap-3 md:gap-5">
        <button aria-label="Search titles" onClick={() => setSearch(!search)} className="text-muted-foreground hover:text-foreground"><Search className="h-5 w-5" /></button>
        <Link to="/parties" className="hidden sm:flex items-center gap-2 text-sm text-muted-foreground hover:text-primary"><Users className="h-4 w-4" /><span className="hidden xl:inline">Watch together</span></Link>
        {admin && <Link to="/admin" aria-label="Admin"><Shield className="h-4 w-4 text-primary" /></Link>}
        <Link to={signedIn ? "/account" : "/auth"} className="inline-flex items-center gap-2 rounded-md bg-secondary px-3 py-2 text-xs font-semibold hover:bg-accent"><User className="h-4 w-4" />{signedIn ? "My library" : "Sign in"}</Link>
        <button aria-label="Open menu" className="lg:hidden" onClick={() => setOpen(!open)}>{open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
      </div>
    </nav>
    {search && <form className="flex items-center gap-3 border-t border-border px-5 py-4 md:px-16" onSubmit={e => { e.preventDefault(); if (query.trim()) navigate(`/search?q=${encodeURIComponent(query.trim())}`); }}><Search className="h-5 w-5 text-primary" /><input autoFocus aria-label="Search movies and shows" placeholder="Find your next obsession…" value={query} onChange={e => setQuery(e.target.value)} className="flex-1 bg-transparent outline-none text-sm" /><button type="submit" className="text-primary text-sm">Search</button></form>}
    {open && <div className="border-t border-border bg-background px-5 py-4 space-y-2 lg:hidden">{[...links, { label: "Watch parties", href: "/parties" }, { label: "My library", href: "/account" }].map(l => <Link key={l.href} to={l.href} className="block py-2 text-sm text-muted-foreground">{l.label}</Link>)}{signedIn && <button className="flex items-center gap-2 py-2 text-sm" onClick={async () => { await supabase.auth.signOut(); navigate("/"); }}><LogOut className="h-4 w-4" />Sign out</button>}</div>}
  </header>;
};
