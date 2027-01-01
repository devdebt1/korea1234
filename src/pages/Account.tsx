import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ContinueWatching } from "@/components/home/ContinueWatching";
import { Button } from "@/components/ui/button";
import { Users, LogOut } from "lucide-react";
const Account = () => {
 const [email,setEmail] = useState<string|null>(null); const [loading,setLoading]=useState(true);
 useEffect(()=>{supabase.auth.getUser().then(({data})=>{setEmail(data.user?.email || null);setLoading(false);});},[]);
 return <div className="min-h-screen bg-background"><Navbar/><main className="pt-32 pb-16 space-y-10"><div className="px-5 md:px-10 lg:px-16"><p className="text-primary text-xs tracking-widest uppercase mb-3">Made simple</p><h1 className="text-4xl font-display font-bold">My library</h1><p className="text-sm text-muted-foreground mt-3">Your place in every story. No badges, no profile setup.</p><div className="mt-6 flex flex-wrap gap-4 items-center">{loading ? <p>Loading account…</p> : email ? <><span className="text-sm text-muted-foreground">{email}</span><Button variant="outline" onClick={async()=>{await supabase.auth.signOut();setEmail(null);window.location.assign('/');}}><LogOut className="h-4 w-4 mr-2"/>Sign out</Button></> : <Button asChild><Link to="/auth">Sign in to save your place</Link></Button>}</div></div>{email && <ContinueWatching/>}<div className="mx-5 md:mx-10 lg:mx-16 p-8 rounded-xl border border-border bg-card"><Users className="h-7 w-7 text-primary mb-4"/><h2 className="text-xl font-bold">Bring your people</h2><p className="text-muted-foreground text-sm mt-2 mb-5">Create a private room or join with an invite code.</p><Button asChild><Link to="/parties">Open watch parties</Link></Button></div></main><Footer/></div>;
};
export default Account;
