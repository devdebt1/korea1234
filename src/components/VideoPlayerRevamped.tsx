import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useWatchProgress } from "@/hooks/useWatchProgress";
import { readPlaybackEvent, resumeUrl } from "@/lib/playback";
import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { 
  X, Maximize, Minimize, ShieldCheck, Server, Captions, 
  SkipForward, SkipBack, ChevronDown, Check,
  Tv, Monitor, Smartphone, Keyboard, AlertTriangle, RotateCw, ExternalLink
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { EMBED_SERVERS, getEmbedUrl } from "@/lib/tmdb";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger,
} from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { KeyboardShortcutsOverlay } from "@/components/player/KeyboardShortcutsOverlay";
import { ShareButton } from "@/components/player/ShareButton";
import { useWatchHistory } from "@/hooks/useWatchHistory";
import { useAdBlocker } from "@/hooks/useAdBlocker";
import { useServerHealth } from "@/hooks/useServerHealth";

interface VideoPlayerProps {
  contentId: number;
  contentType: "movie" | "tv";
  title: string;
  subtitle?: string;
  posterPath?: string | null;
  season?: number;
  episode?: number;
  totalEpisodes?: number;
  totalSeasons?: number;
  onClose: () => void;
  onNextEpisode?: () => void;
  onPreviousEpisode?: () => void;
  onEpisodeSelect?: (episode: number) => void;
  onSeasonSelect?: (season: number) => void;
}

export const VideoPlayerRevamped = ({ 
  contentId, contentType, title, subtitle, posterPath, season, episode,
  totalEpisodes, totalSeasons, onClose, onNextEpisode, onPreviousEpisode,
  onEpisodeSelect, onSeasonSelect
}: VideoPlayerProps) => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedServer, setSelectedServer] = useState("vidlink");
  const [popupBlocked, setPopupBlocked] = useState(0);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [serverPanelOpen, setServerPanelOpen] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [swipeHint, setSwipeHint] = useState<string | null>(null);
  const [loadIssue, setLoadIssue] = useState(false);
  const [reloadNonce, setReloadNonce] = useState(0);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const { upsert } = useWatchProgress();
  const [savedStatus, setSavedStatus] = useState("Sign in to save playback");
  const { data: saved, isLoading: loadingProgress } = useQuery({
    queryKey: ["playback-resume", contentId, contentType, season, episode],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;
      setSavedStatus("Waiting for playback time");
      let q = supabase.from("watch_progress").select("progress_seconds,duration_seconds").eq("user_id", user.id).eq("tmdb_id", contentId).eq("media_type", contentType);
      if (contentType === "tv") q = q.eq("season", season || 1).eq("episode", episode || 1);
      const { data, error } = await q.order("updated_at", { ascending: false }).limit(1).maybeSingle();
      if (error) throw error;
      return data;
    },
  });
  const playerRef = useRef<HTMLDivElement>(null);
  const touchStartRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const hideControlsTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const loadTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { addToHistory } = useWatchHistory();
  const { enabled: adBlockerEnabled } = useAdBlocker();
  const { reportFailure, reportSuccess, getAliveServers, isServerDead, resetAll } = useServerHealth();

  const aliveServers = useMemo(() => getAliveServers(EMBED_SERVERS), [getAliveServers]);
  const currentServer = aliveServers.find(s => s.id === selectedServer) || aliveServers[0];
  const embedUrl = resumeUrl(getEmbedUrl(contentId, contentType, season, episode, currentServer.id), saved && saved.progress_seconds / (saved.duration_seconds || Infinity) < .95 ? saved.progress_seconds : 0);
  const canEmbedCurrentServer = !currentServer.externalOnly;

  useEffect(() => {
    let pending: ReturnType<typeof readPlaybackEvent> = null;
    let lastSaved = 0;
    let saving = false;
    const save = async () => {
      if (!pending || saving) return;
      const value = pending; pending = null; saving = true; lastSaved = Date.now();
      try {
        const stored = await upsert({ tmdb_id: contentId, media_type: contentType, season: contentType === "tv" ? season || 1 : 0, episode: contentType === "tv" ? episode || 1 : 0, progress_seconds: value.seconds, duration_seconds: value.duration, title, poster_path: posterPath || null });
        if (stored) setSavedStatus(`Saved at ${Math.floor(value.seconds / 60)}:${String(value.seconds % 60).padStart(2, "0")}`);
      } catch { setSavedStatus("Could not save playback — try again"); }
      finally { saving = false; if (pending) void save(); }
    };
    const handle = (event: MessageEvent) => {
      if (event.source !== iframeRef.current?.contentWindow || event.origin !== new URL(embedUrl).origin || event.origin !== "https://vidlink.pro") return;
      const value = readPlaybackEvent(event.data, { contentId, contentType, season, episode });
      if (!value) return;
      pending = value;
      if (value.event !== "timeupdate" || Date.now() - lastSaved >= 5000) void save();
    };
    const flush = () => { void save(); };
    window.addEventListener("message", handle);
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", flush);
    return () => { window.removeEventListener("message", handle); window.removeEventListener("pagehide", flush); document.removeEventListener("visibilitychange", flush); void save(); };
  }, [contentId, contentType, season, episode, title, posterPath, embedUrl, upsert]);

  const switchToNextServer = useCallback((markCurrentDead = false) => {
    if (markCurrentDead) reportFailure(currentServer.id);

    const currentIndex = EMBED_SERVERS.findIndex((server) => server.id === currentServer.id);
    const orderedServers = [
      ...EMBED_SERVERS.slice(currentIndex + 1),
      ...EMBED_SERVERS.slice(0, Math.max(currentIndex, 0)),
    ];
    const nextServer = orderedServers.find((server) => !isServerDead(server.id));

    if (nextServer) {
      setSelectedServer(nextServer.id);
    } else {
      resetAll();
      setSelectedServer(EMBED_SERVERS[0].id);
    }

    setIsLoading(true);
    setLoadIssue(false);
    setPopupBlocked(0);
  }, [currentServer.id, isServerDead, reportFailure, resetAll]);

  useEffect(() => {
    if (isServerDead(selectedServer) && aliveServers.length > 0) {
      const next = aliveServers[0];
      setSelectedServer(next.id);
      setIsLoading(true);
      setLoadIssue(false);
    }
  }, [selectedServer, isServerDead, aliveServers]);

  const handleServerChange = (serverId: string) => {
    setIsLoading(true);
    setLoadIssue(false);
    setSelectedServer(serverId);
    setPopupBlocked(0);
    setServerPanelOpen(false);
  };

  const reloadPlayer = () => {
    setIsLoading(true);
    setLoadIssue(false);
    setPopupBlocked(0);
    setReloadNonce((value) => value + 1);
  };

  const openSource = () => {
    const link = document.createElement("a");
    link.href = embedUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.click();
  };

  useEffect(() => {
    if (!canEmbedCurrentServer) {
      setIsLoading(false);
      setLoadIssue(false);
      return;
    }
    if (loadTimeoutRef.current) clearTimeout(loadTimeoutRef.current);
    loadTimeoutRef.current = setTimeout(() => {
      if (isLoading) {
        setLoadIssue(true);
        switchToNextServer(false);
      }
    }, 10000);
    return () => { if (loadTimeoutRef.current) clearTimeout(loadTimeoutRef.current); };
  }, [canEmbedCurrentServer, currentServer.id, isLoading, reloadNonce, switchToNextServer]);

  const resetHideTimer = useCallback(() => {
    setControlsVisible(true);
    if (hideControlsTimer.current) clearTimeout(hideControlsTimer.current);
    hideControlsTimer.current = setTimeout(() => {
      if (!serverPanelOpen) setControlsVisible(false);
    }, 3000);
  }, [serverPanelOpen]);

  useEffect(() => {
    resetHideTimer();
    return () => { if (hideControlsTimer.current) clearTimeout(hideControlsTimer.current); };
  }, [resetHideTimer]);

  const toggleFullscreen = async () => {
    if (!playerRef.current) return;
    try {
      if (!document.fullscreenElement) {
        if (playerRef.current.requestFullscreen) await playerRef.current.requestFullscreen();
        else if ((playerRef.current as any).webkitRequestFullscreen) await (playerRef.current as any).webkitRequestFullscreen();
        setIsFullscreen(true);
      } else {
        if (document.exitFullscreen) await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch (error) {
      console.error('Fullscreen error:', error);
    }
  };

  useEffect(() => {
    if (!adBlockerEnabled) return;
    const originalOpen = window.open;
    window.open = function(...args) { setPopupBlocked(prev => prev + 1); return null; };
    return () => { window.open = originalOpen; };
  }, [adBlockerEnabled]);

  useEffect(() => {
    addToHistory({ contentId, contentType, title, posterPath: null, season, episode, server: selectedServer });
  }, [contentId, contentType, season, episode, selectedServer]);

  useEffect(() => {
    const handleFullscreenChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      resetHideTimer();
      if (e.key === "Escape" && !document.fullscreenElement) onClose();
      if (e.key === "f" || e.key === "F") toggleFullscreen();
      if (e.key === "?") setShowShortcuts(prev => !prev);
      if (contentType === "tv") {
        if (e.key === "ArrowRight" && e.shiftKey && onNextEpisode) onNextEpisode();
        if (e.key === "ArrowLeft" && e.shiftKey && onPreviousEpisode) onPreviousEpisode();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, onNextEpisode, onPreviousEpisode, contentType, resetHideTimer]);

  useEffect(() => {
    if (adBlockerEnabled) {
      document.body.classList.add('ad-blocker-active');
      return () => document.body.classList.remove('ad-blocker-active');
    }
  }, [adBlockerEnabled]);

  const canGoPrevious = contentType === "tv" && episode !== undefined && (episode > 1 || (season !== undefined && season > 1));
  const canGoNext = contentType === "tv" && episode !== undefined && totalEpisodes !== undefined && 
    (episode < totalEpisodes || (totalSeasons !== undefined && season !== undefined && season < totalSeasons));

  return (
    <div 
      ref={playerRef} 
      className="fixed inset-0 z-50 bg-black flex flex-col"
      onMouseMove={resetHideTimer}
      onTouchStart={(e) => {
        resetHideTimer();
        const touch = e.touches[0];
        touchStartRef.current = { x: touch.clientX, y: touch.clientY, time: Date.now() };
      }}
      onTouchEnd={(e) => {
        if (!touchStartRef.current) return;
        const touch = e.changedTouches[0];
        const dx = touch.clientX - touchStartRef.current.x;
        const dy = touch.clientY - touchStartRef.current.y;
        const dt = Date.now() - touchStartRef.current.time;
        const absDx = Math.abs(dx);
        const absDy = Math.abs(dy);
        touchStartRef.current = null;

        if (absDx > 80 && absDx > absDy * 1.5 && dt < 500) {
          if (dx > 0 && canGoPrevious && onPreviousEpisode) {
            onPreviousEpisode();
            setSwipeHint("⏮ Previous Episode");
            setTimeout(() => setSwipeHint(null), 1500);
          } else if (dx < 0 && canGoNext && onNextEpisode) {
            onNextEpisode();
            setSwipeHint("⏭ Next Episode");
            setTimeout(() => setSwipeHint(null), 1500);
          }
        }
      }}
    >
      {/* Top Header */}
      <div className={cn(
        "absolute top-0 left-0 right-0 z-30 transition-all duration-500",
        controlsVisible ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-full pointer-events-none"
      )}>
        <div className="flex items-center justify-between p-3 md:p-4 lg:p-6 bg-gradient-to-b from-black via-black/80 to-transparent">
          <div className="absolute top-0 left-0 right-0 h-px bg-primary/70" />
          
          {/* Left - Title & Protection */}
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <Button 
              variant="ghost" 
              size="icon" 
              aria-label="Close player"
              onClick={onClose} 
                className="h-10 w-10 md:h-12 md:w-12 text-white/90 hover:text-white hover:bg-white/10 rounded-md flex-shrink-0"
            >
              <X className="h-6 w-6" />
            </Button>
            <div className="min-w-0">
              <h2 className="text-base md:text-lg lg:text-xl font-bold text-white truncate font-display">{title}</h2>
              {subtitle && <p className="text-sm text-white/60 truncate">{subtitle}</p>}
              <p role="status" className="text-xs text-primary">{currentServer.id === "vidlink" ? savedStatus : "This source does not report playback time"}</p>
            </div>
            {adBlockerEnabled && (
              <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/20 border border-primary/25 text-primary text-xs font-medium flex-shrink-0">
                <ShieldCheck className="h-4 w-4" />
                <span>Protected</span>
                {popupBlocked > 0 && (
                    <span className="ml-1 px-1.5 py-0.5 bg-primary/25 rounded-full text-[10px] font-bold">
                    {popupBlocked}
                  </span>
                )}
              </div>
            )}
          </div>
          
          {/* Right - Controls */}
          <div className="flex items-center gap-2 md:gap-3 flex-shrink-0">
            <Sheet open={serverPanelOpen} onOpenChange={setServerPanelOpen}>
              <SheetTrigger asChild>
                <Button 
                  variant="outline" 
                  className="h-10 md:h-11 px-3 md:px-4 gap-2 bg-white/5 border-white/10 text-white hover:bg-white/10 hover:text-white hover:border-primary/50 rounded-md transition-all"
                >
                  <Server className="h-4 w-4" />
                  <span className="hidden sm:inline text-sm">{currentServer.name}</span>
                  <span className="sm:hidden text-sm">Server</span>
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </SheetTrigger>
              <SheetContent side="bottom" className="h-[70vh] md:h-[60vh] rounded-t-lg glass-strong border-t border-primary/30">
                <SheetHeader className="pb-4 border-b border-border/30">
                  <SheetTitle className="text-xl font-bold flex items-center gap-2 font-display">
                    <div className="p-2 rounded-md bg-primary">
                      <Server className="h-5 w-5 text-primary-foreground" />
                    </div>
                    Select Server
                  </SheetTitle>
                </SheetHeader>
                <ScrollArea className="h-[calc(100%-80px)] mt-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pr-4">
                    {EMBED_SERVERS.map((server) => {
                      const dead = isServerDead(server.id);
                      return (
                        <button
                          key={server.id}
                          onClick={() => !dead && handleServerChange(server.id)}
                          disabled={dead}
                          className={cn(
                            "relative p-4 rounded-md border transition-all duration-300 text-left overflow-hidden group",
                            dead
                              ? "border-destructive/30 bg-destructive/5 opacity-50 cursor-not-allowed"
                              : "hover:scale-[1.01] hover:shadow-hover",
                            !dead && selectedServer === server.id
                              ? "border-primary bg-primary/10"
                              : !dead && "border-border/30 bg-surface-1/50 hover:border-primary/50"
                          )}
                        >
                          {/* Shimmer effect on selected */}
                          {selectedServer === server.id && !dead && (
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/10 to-transparent animate-shimmer" />
                          )}
                          
                          <div className="relative flex items-start justify-between">
                            <div>
                              <h3 className="font-semibold text-lg font-display">{server.name}</h3>
                              <div className="flex items-center gap-2 mt-1">
                                {dead ? (
                                  <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-destructive/20 text-destructive">
                                    <AlertTriangle className="h-3 w-3" />
                                    Unavailable
                                  </span>
                                ) : (
                                  <>
                                    {server.hasSubtitles && (
                                      <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-primary/20 text-primary border border-primary/25">
                                        <Captions className="h-3 w-3" />
                                        Subtitles
                                      </span>
                                    )}
                                    {server.externalOnly && (
                                      <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-white/10 text-white/70 border border-white/10">
                                        <ExternalLink className="h-3 w-3" />
                                        External
                                      </span>
                                    )}
                                  </>
                                )}
                              </div>
                              <p className="mt-2 text-xs text-muted-foreground leading-relaxed">{server.description}</p>
                            </div>
                            {!dead && selectedServer === server.id && (
                              <div className="h-6 w-6 rounded-full bg-primary flex items-center justify-center">
                                <Check className="h-4 w-4 text-primary-foreground" />
                              </div>
                            )}
                          </div>
                          
                          <div className="flex items-center gap-3 mt-3 text-muted-foreground">
                            <Smartphone className="h-4 w-4" aria-label="Mobile" />
                            <Monitor className="h-4 w-4" aria-label="Desktop" />
                            <Tv className="h-4 w-4" aria-label="TV" />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </ScrollArea>
              </SheetContent>
            </Sheet>

            <ShareButton contentId={contentId} contentType={contentType} title={title} season={season} episode={episode} />

            <Button
              variant="ghost"
              size="icon"
              onClick={reloadPlayer}
              className="h-10 w-10 md:h-11 md:w-11 text-white/80 hover:text-white hover:bg-white/10 rounded-md"
              title="Reload player"
            >
              <RotateCw className="h-5 w-5" />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={openSource}
              className="h-10 w-10 md:h-11 md:w-11 text-white/80 hover:text-white hover:bg-white/10 rounded-md"
              title="Open source in new tab"
            >
              <ExternalLink className="h-5 w-5" />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowShortcuts(true)}
              className="hidden md:flex h-10 w-10 md:h-11 md:w-11 text-white/80 hover:text-white hover:bg-white/10 rounded-md"
              title="Keyboard shortcuts (?)"
            >
              <Keyboard className="h-5 w-5" />
            </Button>

            <Button 
              variant="ghost" 
              size="icon" 
              onClick={toggleFullscreen} 
              className="h-10 w-10 md:h-11 md:w-11 text-white/80 hover:text-white hover:bg-white/10 rounded-md"
            >
              {isFullscreen ? <Minimize className="h-5 w-5" /> : <Maximize className="h-5 w-5" />}
            </Button>
          </div>
        </div>
      </div>

      {/* Swipe Hint */}
      {swipeHint && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-40 glass-strong px-6 py-3 rounded-2xl text-white text-lg font-bold pointer-events-none animate-scale-in shadow-neon">
          {swipeHint}
        </div>
      )}

      {/* Video Container */}
      <div className="flex-1 w-full relative overflow-hidden">
        {!canEmbedCurrentServer ? (
          <div className="absolute inset-0 flex items-center justify-center bg-black z-10 px-6">
            <div className="max-w-md text-center space-y-4">
              <div className="mx-auto h-14 w-14 rounded-full bg-primary/15 border border-primary/25 flex items-center justify-center">
                <ExternalLink className="h-7 w-7 text-primary" />
              </div>
              <div>
                <h3 className="text-xl font-display font-bold text-white">Open official watch options</h3>
                <p className="mt-2 text-sm text-white/60">
                  This source shows legal availability outside the embedded player.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                <Button onClick={openSource} className="gap-2 rounded-full">
                  <ExternalLink className="h-4 w-4" />
                  Open in new tab
                </Button>
                <Button variant="outline" onClick={() => switchToNextServer(false)} className="gap-2 rounded-full border-white/20 bg-white/5 text-white hover:bg-white/10 hover:text-white">
                  <Server className="h-4 w-4" />
                  Try another source
                </Button>
              </div>
            </div>
          </div>
        ) : isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-black z-10">
            <div className="flex flex-col items-center gap-4 px-6 text-center">
              <div className="relative">
                <div className="absolute -inset-4 rounded-full bg-primary/20 blur-xl" />
                <div className="relative animate-spin rounded-full h-14 w-14 border-4 border-primary/20 border-t-primary" />
              </div>
              <div className="text-center space-y-3">
                <p className="text-white/60 text-sm font-medium">
                  {loadIssue ? `${currentServer.name} is taking longer than usual.` : `Loading ${currentServer.name}...`}
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    onClick={reloadPlayer}
                    className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-white/75 hover:border-primary/60 hover:text-primary transition-colors"
                  >
                    <RotateCw className="h-3.5 w-3.5" />
                    Reload
                  </button>
                  <button
                    type="button"
                    onClick={() => switchToNextServer(true)}
                    className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-white/75 hover:border-primary/60 hover:text-primary transition-colors"
                  >
                    <Server className="h-3.5 w-3.5" />
                    Try next source
                  </button>
                  <button
                    type="button"
                    onClick={openSource}
                    className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-white/75 hover:border-primary/60 hover:text-primary transition-colors"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Open tab
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {canEmbedCurrentServer && !loadingProgress && (
          <iframe
            ref={iframeRef}
            title="Movie playback"
            key={`${selectedServer}-${contentId}-${season}-${episode}-${reloadNonce}`}
            src={embedUrl}
            className={cn(
              "w-full h-full transition-opacity duration-500",
              isLoading ? "opacity-0" : "opacity-100"
            )}
            allowFullScreen={true}
            allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
            referrerPolicy="no-referrer"
            onLoad={() => { setIsLoading(false); setLoadIssue(false); reportSuccess(currentServer.id); }}
            onError={() => { setLoadIssue(true); switchToNextServer(false); }}
            style={{ border: 'none' }}
          />
        )}
      </div>

      {/* Bottom Controls - TV Shows */}
      {contentType === "tv" && (
        <div className={cn(
          "absolute bottom-0 left-0 right-0 z-30 transition-all duration-500",
          controlsVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-full pointer-events-none"
        )}>
          <div className="bg-gradient-to-t from-black via-black/90 to-transparent pt-12 pb-6 px-4 md:px-6 lg:px-8">
            {/* Holographic accent line */}
            <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
            
            {/* Episode Navigation */}
            <div className="flex items-center justify-center gap-4">
              {onPreviousEpisode && (
                <Button
                  variant="ghost"
                  size="lg"
                  onClick={onPreviousEpisode}
                  disabled={!canGoPrevious}
                  className="gap-2 text-white/80 hover:text-white hover:bg-white/10 disabled:opacity-30 rounded-xl"
                >
                  <SkipBack className="h-5 w-5" />
                  <span className="hidden sm:inline">Previous</span>
                </Button>
              )}

              {/* Episode/Season selector */}
              {onEpisodeSelect && totalEpisodes && (
                <Select value={String(episode)} onValueChange={(v) => onEpisodeSelect(Number(v))}>
                  <SelectTrigger className="w-40 bg-white/5 border-white/10 text-white rounded-xl">
                    <SelectValue placeholder="Episode" />
                  </SelectTrigger>
                  <SelectContent className="glass-strong border-border/30">
                    {Array.from({ length: totalEpisodes }, (_, i) => (
                      <SelectItem key={i + 1} value={String(i + 1)}>Episode {i + 1}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}

              {onSeasonSelect && totalSeasons && (
                <Select value={String(season)} onValueChange={(v) => onSeasonSelect(Number(v))}>
                  <SelectTrigger className="w-32 bg-white/5 border-white/10 text-white rounded-xl">
                    <SelectValue placeholder="Season" />
                  </SelectTrigger>
                  <SelectContent className="glass-strong border-border/30">
                    {Array.from({ length: totalSeasons }, (_, i) => (
                      <SelectItem key={i + 1} value={String(i + 1)}>Season {i + 1}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}

              {onNextEpisode && (
                <Button
                  variant="ghost"
                  size="lg"
                  onClick={onNextEpisode}
                  disabled={!canGoNext}
                  className="gap-2 text-white/80 hover:text-white hover:bg-white/10 disabled:opacity-30 rounded-xl"
                >
                  <span className="hidden sm:inline">Next</span>
                  <SkipForward className="h-5 w-5" />
                </Button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Keyboard Shortcuts Overlay */}
      <KeyboardShortcutsOverlay visible={showShortcuts} onClose={() => setShowShortcuts(false)} />
    </div>
  );
};
