import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PageTransition } from "@/components/PageTransition";
import { ChangelogPoster } from "@/components/admin/ChangelogPoster";
import { DiscordMessenger } from "@/components/admin/DiscordMessenger";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  Shield, Users, Ban, MessageSquare, Star, Activity, Trash2, UserX,
  Globe, PartyPopper, AlertTriangle, Check, X, Send, Plus, LayoutDashboard,
  TrendingUp, Clock, RefreshCw,
} from "lucide-react";

const Admin = () => {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  // Users tab state
  const [userSearch, setUserSearch] = useState("");
  const [banTarget, setBanTarget] = useState<{ id: string; name: string } | null>(null);
  const [banReason, setBanReason] = useState("");
  const [banPermanent, setBanPermanent] = useState(false);

  // Safety tab state
  const [ipAddress, setIpAddress] = useState("");
  const [ipReason, setIpReason] = useState("");

  // Broadcast tab state
  const [clType, setClType] = useState("update");
  const [clVersion, setClVersion] = useState("");
  const [clChanges, setClChanges] = useState("");
  const [clAnnounce, setClAnnounce] = useState(true);
  const [clVisible, setClVisible] = useState(true);

  useEffect(() => {
    (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) { navigate("/auth"); return; }
      const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", session.user.id);
      const list = (roles || []).map((r: any) => r.role);
      if (!list.includes("admin") && !list.includes("super_admin")) {
        toast.error("Access denied");
        navigate("/home");
        return;
      }
      setIsAdmin(true);
      setLoading(false);
    })();
  }, [navigate]);

  const q = <T,>(key: any[], fn: () => Promise<T>) =>
    useQuery({ queryKey: key, queryFn: fn, enabled: isAdmin });

  const { data: users = [] } = q(["adm-users", userSearch], async () => {
    let query = supabase.from("profiles").select("*").order("created_at", { ascending: false }).limit(60);
    if (userSearch) query = query.ilike("display_name", `%${userSearch}%`);
    const { data } = await query;
    return data || [];
  });

  const { data: roles = [] } = q(["adm-roles"], async () => {
    const { data } = await supabase.from("user_roles").select("*");
    return data || [];
  });

  const { data: bans = [] } = q(["adm-bans"], async () => {
    const { data } = await supabase.from("user_bans").select("*").order("banned_at", { ascending: false });
    return data || [];
  });

  const { data: ipBans = [] } = q(["adm-ipbans"], async () => {
    const { data } = await supabase.from("ip_bans").select("*").order("banned_at", { ascending: false });
    return data || [];
  });

  const { data: reports = [] } = q(["adm-reports"], async () => {
    const { data } = await supabase.from("content_reports").select("*").order("created_at", { ascending: false }).limit(60);
    return data || [];
  });

  const { data: comments = [] } = q(["adm-comments"], async () => {
    const { data } = await supabase.from("comments").select("*").order("created_at", { ascending: false }).limit(40);
    return data || [];
  });

  const { data: reviews = [] } = q(["adm-reviews"], async () => {
    const { data } = await supabase.from("reviews").select("*").order("created_at", { ascending: false }).limit(40);
    return data || [];
  });

  const { data: parties = [] } = q(["adm-parties"], async () => {
    const { data } = await supabase.from("watch_parties").select("*").eq("is_active", true).order("created_at", { ascending: false });
    return data || [];
  });

  const { data: stats = [] } = q(["adm-stats"], async () => {
    const { data } = await supabase.from("user_statistics").select("*").order("total_watch_time", { ascending: false }).limit(15);
    return data || [];
  });

  const { data: activity = [] } = q(["adm-activity"], async () => {
    const { data } = await supabase.from("activity_logs").select("*").order("created_at", { ascending: false }).limit(40);
    return data || [];
  });

  const profileMap = useMemo(
    () => new Map(users.map((u: any) => [u.id, u])),
    [users],
  );
  const nameOf = (id: string) => (profileMap.get(id) as any)?.display_name || `${id.slice(0, 8)}…`;
  const roleOf = (id: string) => (roles.find((r: any) => r.user_id === id) as any)?.role || "user";

  const pendingReports = reports.filter((r: any) => r.status === "pending");

  const mut = (fn: (v: any) => Promise<void>, msg: string, keys: string[]) =>
    useMutation({
      mutationFn: fn,
      onSuccess: () => {
        toast.success(msg);
        keys.forEach((k) => qc.invalidateQueries({ queryKey: [k] }));
      },
      onError: (e: any) => toast.error(e.message || "Action failed"),
    });

  const banUser = mut(async () => {
    if (!banTarget || !banReason.trim()) throw new Error("Reason required");
    const { data: { session } } = await supabase.auth.getSession();
    const { error } = await supabase.from("user_bans").insert({
      user_id: banTarget.id,
      reason: banReason.trim(),
      is_permanent: banPermanent,
      banned_by: session?.user?.id || null,
    });
    if (error) throw error;
  }, "User banned", ["adm-bans"]);

  const unban = mut(async (id: string) => {
    const { error } = await supabase.from("user_bans").delete().eq("id", id);
    if (error) throw error;
  }, "Ban lifted", ["adm-bans"]);

  const banIp = mut(async () => {
    if (!ipAddress.trim() || !ipReason.trim()) throw new Error("IP and reason required");
    const { data: { session } } = await supabase.auth.getSession();
    const { error } = await supabase.from("ip_bans").insert({
      ip_address: ipAddress.trim(),
      reason: ipReason.trim(),
      is_permanent: true,
      banned_by: session?.user?.id || null,
    });
    if (error) throw error;
  }, "IP banned", ["adm-ipbans"]);

  const unbanIp = mut(async (id: string) => {
    const { error } = await supabase.from("ip_bans").delete().eq("id", id);
    if (error) throw error;
  }, "IP ban removed", ["adm-ipbans"]);

  const setRole = mut(async ({ userId, role }: any) => {
    await supabase.from("user_roles").delete().eq("user_id", userId);
    if (role !== "user") {
      const { error } = await supabase.from("user_roles").insert({ user_id: userId, role });
      if (error) throw error;
    }
  }, "Role updated", ["adm-roles"]);

  const delComment = mut(async (id: string) => {
    const { error } = await supabase.from("comments").delete().eq("id", id);
    if (error) throw error;
  }, "Comment removed", ["adm-comments"]);

  const delReview = mut(async (id: string) => {
    const { error } = await supabase.from("reviews").delete().eq("id", id);
    if (error) throw error;
  }, "Review removed", ["adm-reviews"]);

  const resolveReport = mut(async ({ id, status }: any) => {
    const { data: { session } } = await supabase.auth.getSession();
    const { error } = await supabase.from("content_reports").update({
      status,
      reviewed_by: session?.user?.id || null,
      reviewed_at: new Date().toISOString(),
    }).eq("id", id);
    if (error) throw error;
  }, "Report updated", ["adm-reports"]);

  const endParty = mut(async (id: string) => {
    const { error } = await supabase.from("watch_parties").update({ is_active: false, ended_at: new Date().toISOString() }).eq("id", id);
    if (error) throw error;
  }, "Party ended", ["adm-parties"]);

  const publishChangelog = mut(async () => {
    const changes = clChanges.split("\n").map((c) => c.trim()).filter(Boolean);
    if (!changes.length) throw new Error("Add at least one change");
    const { error } = await supabase.from("pending_changelogs").insert({
      type: clType,
      version: clVersion.trim() || null,
      changes,
      site_visible: clVisible,
      is_announcement: clAnnounce,
    });
    if (error) throw error;
  }, "Changelog published", ["pending-changelogs", "changelogs"]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary" />
      </div>
    );
  }
  if (!isAdmin) return null;

  const overviewCards = [
    { label: "Members", value: users.length, icon: Users, hint: "latest 60 loaded" },
    { label: "Open reports", value: pendingReports.length, icon: AlertTriangle, hint: "awaiting review" },
    { label: "Active bans", value: bans.length + ipBans.length, icon: Ban, hint: "users + IPs" },
    { label: "Live parties", value: parties.length, icon: PartyPopper, hint: "in progress" },
  ];

  return (
    <PageTransition>
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="container mx-auto px-4 pt-24 pb-16">
          <div className="flex items-start justify-between gap-4 mb-8 flex-wrap">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-primary/10">
                <Shield className="h-7 w-7 text-primary" />
              </div>
              <div>
                <h1 className="text-3xl font-bold font-display">Control Room</h1>
                <p className="text-muted-foreground text-sm">Moderation, community and broadcast tools</p>
              </div>
            </div>
            <Button
              variant="outline"
              className="gap-2"
              onClick={() => {
                qc.invalidateQueries();
                toast.success("Data refreshed");
              }}
            >
              <RefreshCw className="h-4 w-4" /> Refresh
            </Button>
          </div>

          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList className="bg-card/50 border border-border/30 flex-wrap h-auto p-1">
              <TabsTrigger value="overview" className="gap-1.5"><LayoutDashboard className="h-4 w-4" /> Overview</TabsTrigger>
              <TabsTrigger value="members" className="gap-1.5"><Users className="h-4 w-4" /> Members</TabsTrigger>
              <TabsTrigger value="moderation" className="gap-1.5"><AlertTriangle className="h-4 w-4" /> Moderation</TabsTrigger>
              <TabsTrigger value="safety" className="gap-1.5"><Ban className="h-4 w-4" /> Safety</TabsTrigger>
              <TabsTrigger value="broadcast" className="gap-1.5"><Send className="h-4 w-4" /> Broadcast</TabsTrigger>
              <TabsTrigger value="insights" className="gap-1.5"><TrendingUp className="h-4 w-4" /> Insights</TabsTrigger>
            </TabsList>

            {/* OVERVIEW */}
            <TabsContent value="overview" className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {overviewCards.map((c) => (
                  <Card key={c.label} className="border-border/30 bg-card/50">
                    <CardContent className="p-4">
                      <c.icon className="h-5 w-5 text-primary mb-3" />
                      <p className="text-3xl font-bold font-display">{c.value}</p>
                      <p className="text-sm font-medium">{c.label}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{c.hint}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="border-border/30 bg-card/50">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2"><Users className="h-5 w-5 text-primary" /> Newest members</CardTitle>
                    <CardDescription>Latest sign-ups</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {users.slice(0, 6).map((u: any) => (
                      <div key={u.id} className="flex items-center gap-3 p-2.5 rounded-xl bg-background/50 border border-border/20">
                        <Avatar className="h-8 w-8">
                          {u.avatar_url && <AvatarImage src={u.avatar_url} />}
                          <AvatarFallback className="bg-primary/10 text-primary text-xs">
                            {(u.display_name || "U")[0].toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{u.display_name || "Anonymous"}</p>
                          <p className="text-xs text-muted-foreground">{new Date(u.created_at).toLocaleDateString()}</p>
                        </div>
                        <Badge variant="outline" className="text-[10px] capitalize">{roleOf(u.id)}</Badge>
                      </div>
                    ))}
                    {users.length === 0 && <p className="text-sm text-muted-foreground py-6 text-center">No members yet</p>}
                  </CardContent>
                </Card>

                <Card className="border-border/30 bg-card/50">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2"><Clock className="h-5 w-5 text-primary" /> Needs attention</CardTitle>
                    <CardDescription>Reports waiting on a decision</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {pendingReports.length === 0 ? (
                      <p className="text-sm text-muted-foreground py-6 text-center">Queue is clear</p>
                    ) : pendingReports.slice(0, 6).map((r: any) => (
                      <div key={r.id} className="p-2.5 rounded-xl bg-background/50 border border-border/20">
                        <div className="flex items-center gap-2">
                          <Badge variant="destructive" className="text-[10px]">{r.content_type}</Badge>
                          <span className="text-xs text-muted-foreground">{new Date(r.created_at).toLocaleDateString()}</span>
                        </div>
                        <p className="text-sm mt-1 line-clamp-1">{r.reason}</p>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* MEMBERS */}
            <TabsContent value="members" className="space-y-4">
              <Input
                placeholder="Search members by name…"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                className="max-w-sm"
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {users.map((u: any) => (
                  <Card key={u.id} className="border-border/30 bg-card/50">
                    <CardContent className="p-4 flex items-center gap-3">
                      <Avatar className="h-10 w-10">
                        {u.avatar_url && <AvatarImage src={u.avatar_url} />}
                        <AvatarFallback className="bg-primary/10 text-primary">
                          {(u.display_name || "U")[0].toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">{u.display_name || "Anonymous"}</p>
                        <p className="text-xs text-muted-foreground truncate">{u.email || u.id.slice(0, 12) + "…"}</p>
                      </div>
                      <Select value={roleOf(u.id)} onValueChange={(role) => setRole.mutate({ userId: u.id, role })}>
                        <SelectTrigger className="w-28 h-8 text-xs"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="user">User</SelectItem>
                          <SelectItem value="moderator">Moderator</SelectItem>
                          <SelectItem value="admin">Admin</SelectItem>
                        </SelectContent>
                      </Select>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive h-8 w-8"
                        onClick={() => {
                          setBanTarget({ id: u.id, name: u.display_name || "user" });
                          setBanReason("");
                          setBanPermanent(false);
                        }}
                      >
                        <UserX className="h-4 w-4" />
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <Dialog open={!!banTarget} onOpenChange={(o) => !o && setBanTarget(null)}>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Ban {banTarget?.name}</DialogTitle>
                    <DialogDescription>They lose access immediately until the ban is lifted.</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label>Reason</Label>
                      <Textarea value={banReason} onChange={(e) => setBanReason(e.target.value)} className="mt-1" placeholder="Why is this member being banned?" />
                    </div>
                    <div className="flex items-center justify-between p-3 rounded-xl bg-card/50 border border-border/30">
                      <Label>Permanent ban</Label>
                      <Switch checked={banPermanent} onCheckedChange={setBanPermanent} />
                    </div>
                    <Button
                      variant="destructive"
                      className="w-full"
                      disabled={banUser.isPending}
                      onClick={() => banUser.mutate(undefined, { onSuccess: () => setBanTarget(null) })}
                    >
                      {banUser.isPending ? "Banning…" : "Confirm ban"}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </TabsContent>

            {/* MODERATION */}
            <TabsContent value="moderation" className="space-y-6">
              <Card className="border-border/30 bg-card/50">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2"><AlertTriangle className="h-5 w-5 text-primary" /> Report queue</CardTitle>
                  <CardDescription>{pendingReports.length} pending</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  {reports.length === 0 ? (
                    <p className="text-sm text-muted-foreground py-8 text-center">No reports</p>
                  ) : reports.map((r: any) => (
                    <div key={r.id} className="flex items-start justify-between gap-3 p-3 rounded-xl bg-background/50 border border-border/20">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge variant={r.status === "pending" ? "destructive" : "secondary"} className="text-[10px]">{r.status}</Badge>
                          <span className="text-xs text-muted-foreground">{r.content_type}</span>
                        </div>
                        <p className="text-sm font-medium">{r.reason}</p>
                        {r.description && <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{r.description}</p>}
                      </div>
                      {r.status === "pending" && (
                        <div className="flex gap-1 shrink-0">
                          <Button size="icon" variant="ghost" className="h-8 w-8 text-emerald-400" onClick={() => resolveReport.mutate({ id: r.id, status: "resolved" })}>
                            <Check className="h-4 w-4" />
                          </Button>
                          <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive" onClick={() => resolveReport.mutate({ id: r.id, status: "dismissed" })}>
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      )}
                    </div>
                  ))}
                </CardContent>
              </Card>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="border-border/30 bg-card/50">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2"><MessageSquare className="h-5 w-5 text-primary" /> Comments</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 max-h-[420px] overflow-y-auto">
                    {comments.map((c: any) => (
                      <div key={c.id} className="flex items-start justify-between gap-2 p-3 rounded-xl bg-background/50 border border-border/20">
                        <div className="min-w-0">
                          <p className="text-sm line-clamp-2">{c.comment_text}</p>
                          <p className="text-xs text-muted-foreground mt-1">{nameOf(c.user_id)} · {c.content_type} #{c.content_id}</p>
                        </div>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive shrink-0" onClick={() => delComment.mutate(c.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                    {comments.length === 0 && <p className="text-sm text-muted-foreground py-8 text-center">No comments</p>}
                  </CardContent>
                </Card>

                <Card className="border-border/30 bg-card/50">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2"><Star className="h-5 w-5 text-primary" /> Reviews</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 max-h-[420px] overflow-y-auto">
                    {reviews.map((r: any) => (
                      <div key={r.id} className="flex items-start justify-between gap-2 p-3 rounded-xl bg-background/50 border border-border/20">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="text-[10px]">{r.rating}/10</Badge>
                            <span className="text-xs text-muted-foreground">{r.content_type} #{r.content_id}</span>
                          </div>
                          {r.review_text && <p className="text-sm mt-1 line-clamp-2">{r.review_text}</p>}
                        </div>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive shrink-0" onClick={() => delReview.mutate(r.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                    {reviews.length === 0 && <p className="text-sm text-muted-foreground py-8 text-center">No reviews</p>}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* SAFETY */}
            <TabsContent value="safety" className="space-y-6">
              <Card className="border-border/30 bg-card/50">
                <CardHeader>
                  <CardTitle className="text-lg">Banned members</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {bans.length === 0 ? (
                    <p className="text-sm text-muted-foreground py-8 text-center">No active bans</p>
                  ) : bans.map((b: any) => (
                    <div key={b.id} className="flex items-center justify-between gap-3 p-3 rounded-xl bg-background/50 border border-border/20">
                      <div className="min-w-0">
                        <p className="text-sm font-medium">{nameOf(b.user_id)}</p>
                        <p className="text-xs text-muted-foreground line-clamp-1">{b.reason}</p>
                        <div className="flex items-center gap-2 mt-1">
                          {b.is_permanent && <Badge variant="destructive" className="text-[10px]">Permanent</Badge>}
                          <span className="text-[10px] text-muted-foreground">{new Date(b.banned_at).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <Button variant="ghost" size="sm" className="text-emerald-400 shrink-0" onClick={() => unban.mutate(b.id)}>
                        <Check className="h-4 w-4 mr-1" /> Lift
                      </Button>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card className="border-border/30 bg-card/50">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2"><Globe className="h-5 w-5 text-primary" /> IP blocks</CardTitle>
                  <CardDescription>Blocks access before sign-in</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex flex-col sm:flex-row gap-2">
                    <Input placeholder="IP address" value={ipAddress} onChange={(e) => setIpAddress(e.target.value)} className="flex-1" />
                    <Input placeholder="Reason" value={ipReason} onChange={(e) => setIpReason(e.target.value)} className="flex-1" />
                    <Button onClick={() => banIp.mutate(undefined, { onSuccess: () => { setIpAddress(""); setIpReason(""); } })} disabled={banIp.isPending}>
                      Block IP
                    </Button>
                  </div>
                  {ipBans.map((b: any) => (
                    <div key={b.id} className="flex items-center justify-between p-3 rounded-xl bg-background/50 border border-border/20">
                      <div>
                        <p className="font-mono text-sm">{b.ip_address}</p>
                        <p className="text-xs text-muted-foreground">{b.reason}</p>
                      </div>
                      <Button variant="ghost" size="sm" className="text-emerald-400" onClick={() => unbanIp.mutate(b.id)}>Remove</Button>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card className="border-border/30 bg-card/50">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2"><PartyPopper className="h-5 w-5 text-primary" /> Live watch parties</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {parties.length === 0 ? (
                    <p className="text-sm text-muted-foreground py-8 text-center">No active parties</p>
                  ) : parties.map((p: any) => (
                    <div key={p.id} className="flex items-center justify-between p-3 rounded-xl bg-background/50 border border-border/20">
                      <div>
                        <p className="text-sm font-medium">{p.title}</p>
                        <p className="text-xs text-muted-foreground">Code {p.invite_code} · host {nameOf(p.host_id)}</p>
                      </div>
                      <Button variant="destructive" size="sm" onClick={() => endParty.mutate(p.id)}>End</Button>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>

            {/* BROADCAST */}
            <TabsContent value="broadcast" className="space-y-6">
              <Card className="border-border/30 bg-card/50">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2"><Plus className="h-5 w-5 text-primary" /> New release note</CardTitle>
                  <CardDescription>Publish to the changelog page and optionally pop it in-app</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <Label>Type</Label>
                      <Select value={clType} onValueChange={setClType}>
                        <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="publish">Publish</SelectItem>
                          <SelectItem value="feature">Feature</SelectItem>
                          <SelectItem value="fix">Bug fix</SelectItem>
                          <SelectItem value="update">Update</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Version (optional)</Label>
                      <Input value={clVersion} onChange={(e) => setClVersion(e.target.value)} placeholder="4.0.0" className="mt-1" />
                    </div>
                  </div>
                  <div>
                    <Label>Changes (one per line)</Label>
                    <Textarea value={clChanges} onChange={(e) => setClChanges(e.target.value)} className="mt-1 min-h-[120px]" placeholder={"Added episode countdowns\nRebuilt the admin control room"} />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="flex items-center justify-between p-3 rounded-xl bg-background/50 border border-border/30">
                      <Label>Show on changelog page</Label>
                      <Switch checked={clVisible} onCheckedChange={setClVisible} />
                    </div>
                    <div className="flex items-center justify-between p-3 rounded-xl bg-background/50 border border-border/30">
                      <Label>Pop up for users</Label>
                      <Switch checked={clAnnounce} onCheckedChange={setClAnnounce} />
                    </div>
                  </div>
                  <Button className="w-full gap-2" disabled={publishChangelog.isPending} onClick={() => publishChangelog.mutate(undefined, { onSuccess: () => setClChanges("") })}>
                    <Send className="h-4 w-4" /> {publishChangelog.isPending ? "Publishing…" : "Publish release note"}
                  </Button>
                </CardContent>
              </Card>

              <ChangelogPoster />
              <DiscordMessenger />
            </TabsContent>

            {/* INSIGHTS */}
            <TabsContent value="insights" className="space-y-6">
              <Card className="border-border/30 bg-card/50">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2"><TrendingUp className="h-5 w-5 text-primary" /> Most active watchers</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {stats.length === 0 ? (
                    <p className="text-sm text-muted-foreground py-8 text-center">No watch data yet</p>
                  ) : stats.map((s: any, i: number) => (
                    <div key={s.id} className="flex items-center justify-between p-3 rounded-xl bg-background/50 border border-border/20">
                      <div className="flex items-center gap-3">
                        <span className={cn("text-xs font-bold w-6", i < 3 ? "text-primary" : "text-muted-foreground")}>#{i + 1}</span>
                        <span className="text-sm font-medium">{nameOf(s.user_id)}</span>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span>{s.movies_watched || 0} films</span>
                        <span>{s.tv_shows_watched || 0} shows</span>
                        <span>{Math.floor((s.total_watch_time || 0) / 3600)}h</span>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card className="border-border/30 bg-card/50">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2"><Activity className="h-5 w-5 text-primary" /> Recent activity</CardTitle>
                </CardHeader>
                <CardContent className="space-y-1.5 max-h-[400px] overflow-y-auto">
                  {activity.length === 0 ? (
                    <p className="text-sm text-muted-foreground py-8 text-center">No activity logged</p>
                  ) : activity.map((a: any) => (
                    <div key={a.id} className="flex items-center justify-between p-2.5 rounded-lg bg-background/50 text-sm">
                      <span>{nameOf(a.user_id)} · {a.activity_type}</span>
                      <span className="text-xs text-muted-foreground">{new Date(a.created_at).toLocaleString()}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </main>
        <Footer />
      </div>
    </PageTransition>
  );
};

export default Admin;
