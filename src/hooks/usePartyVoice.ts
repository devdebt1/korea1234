import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

type Signal = { id: string; sender_id: string; kind: string; payload: unknown };
export function usePartyVoice(partyId: string | undefined, userId: string | null, members: string[]) {
  const [joined, setJoined] = useState(false);
  const [joining, setJoining] = useState(false);
  const [muted, setMuted] = useState(false);
  const [connected, setConnected] = useState(0);
  const [error, setError] = useState("");
  const stream = useRef<MediaStream | null>(null);
  const peers = useRef(new Map<string, RTCPeerConnection>());
  const audio = useRef(new Map<string, HTMLAudioElement>());
  const candidates = useRef(new Map<string, RTCIceCandidateInit[]>());
  const memberRef = useRef(members); memberRef.current = members;
  const active = useRef(false);
  const started = useRef("");
  const session = useRef(0);
  const send = useCallback(async (recipient: string, kind: "offer" | "answer" | "ice" | "leave", payload: object) => {
    if (!partyId || !userId) return;
    const { error } = await supabase.from("party_voice_signals").insert({ party_id: partyId, sender_id: userId, recipient_id: recipient, kind, payload: payload as never });
    if (error) throw error;
  }, [partyId, userId]);
  const drop = useCallback((id: string) => {
    peers.current.get(id)?.close(); peers.current.delete(id);
    const element = audio.current.get(id); if (element) { element.pause(); element.srcObject = null; element.remove(); }
    audio.current.delete(id); candidates.current.delete(id);
    setConnected([...peers.current.values()].filter(p => p.connectionState === "connected").length);
  }, []);
  const leave = useCallback(() => {
    active.current = false; session.current++;
    for (const id of peers.current.keys()) { void send(id, "leave", {}).catch(() => {}); }
    for (const id of [...peers.current.keys()]) drop(id);
    stream.current?.getTracks().forEach(track => track.stop()); stream.current = null;
    setJoined(false); setJoining(false); setMuted(false);
  }, [send, drop]);
  const makePeer = useCallback((id: string) => {
    const existing = peers.current.get(id); if (existing) return existing;
    // No external relay: audio goes directly to the other room members.
    const peer = new RTCPeerConnection({ iceServers: [] }); peers.current.set(id, peer);
    stream.current?.getTracks().forEach(track => peer.addTrack(track, stream.current!));
    peer.onicecandidate = e => { if (e.candidate) void send(id, "ice", e.candidate.toJSON()).catch(() => setError("Voice connection could not be sent. Leave and retry.")); };
    peer.ontrack = e => {
      let element = audio.current.get(id);
      if (!element) { element = document.createElement("audio"); element.autoplay = true; audio.current.set(id, element); document.body.appendChild(element); }
      element.srcObject = e.streams[0] || new MediaStream([e.track]);
      void element.play().catch(() => setError("Audio was blocked by your browser. Click Enable audio."));
    };
    peer.onconnectionstatechange = () => {
      setConnected([...peers.current.values()].filter(p => p.connectionState === "connected").length);
      if (peer.connectionState === "failed") { setError("Direct voice connection failed. Some networks require a voice relay, which is not configured."); drop(id); }
    };
    return peer;
  }, [send, drop]);
  useEffect(() => {
    if (!joined || !partyId || !userId) return;
    let busy = false;
    let cancelled = false;
    const process = async (signal: Signal) => {
      const id = signal.sender_id;
      if (signal.kind === "leave") { drop(id); return; }
      const peer = makePeer(id);
      if (signal.kind === "ice") {
        const ice = signal.payload as RTCIceCandidateInit;
        if (peer.remoteDescription) await peer.addIceCandidate(ice);
        else candidates.current.set(id, [...(candidates.current.get(id) || []), ice]);
        return;
      }
      const description = signal.payload as RTCSessionDescriptionInit;
      if (description.type !== signal.kind || typeof description.sdp !== "string") return;
      if (signal.kind === "offer" && peer.signalingState !== "stable") {
        if (userId < id) return;
        await peer.setLocalDescription({ type: "rollback" });
      }
      if (signal.kind === "answer" && peer.signalingState !== "have-local-offer") return;
      await peer.setRemoteDescription(description);
      for (const ice of candidates.current.get(id) || []) await peer.addIceCandidate(ice);
      candidates.current.delete(id);
      if (signal.kind === "offer") { await peer.setLocalDescription(await peer.createAnswer()); await send(id, "answer", peer.localDescription!.toJSON()); }
    };
    const receive = async () => {
      if (busy || !active.current || cancelled) return;
      busy = true;
      try {
        const { data, error } = await supabase.from("party_voice_signals").select("id,sender_id,kind,payload").eq("party_id", partyId).eq("recipient_id", userId).gte("created_at", started.current).order("created_at", { ascending: true }).order("id", { ascending: true }).limit(100);
        if (error) throw error;
        for (const signal of data || []) {
          if (!active.current || cancelled) break;
          try { await process(signal); } catch { setError("Could not connect a participant. Leave voice and retry."); }
          await supabase.from("party_voice_signals").delete().eq("id", signal.id);
        }
      } catch { setError("Voice connection unavailable. Leave and retry."); }
      finally { busy = false; }
    };
    const channel = supabase.channel(`voice-signals-${partyId}-${userId}-${Math.random()}`).on("postgres_changes", { event: "INSERT", schema: "public", table: "party_voice_signals", filter: `recipient_id=eq.${userId}` }, () => void receive()).subscribe(status => { if (status === "SUBSCRIBED") void receive(); });
    // Recover signals if an event arrives while the previous batch is processing.
    const timer = setInterval(() => void receive(), 2500);
    return () => { cancelled = true; clearInterval(timer); void supabase.removeChannel(channel); };
  }, [joined, partyId, userId, makePeer, send, drop]);
  useEffect(() => { return () => leave(); }, [leave]);
  const join = async () => {
    if (active.current || joining || !userId || !partyId) return;
    const version = ++session.current;
    setJoining(true); setError("");
    try {
      if (!navigator.mediaDevices?.getUserMedia || !window.RTCPeerConnection) throw new Error("Voice needs a secure browser with microphone support.");
      const mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true }, video: false });
      if (version !== session.current) { mic.getTracks().forEach(t => t.stop()); return; }
      stream.current = mic; active.current = true; started.current = new Date().toISOString(); setJoined(true); setMuted(false);
      for (const id of new Set(memberRef.current.filter(id => id !== userId))) {
        const peer = makePeer(id); await peer.setLocalDescription(await peer.createOffer()); await send(id, "offer", peer.localDescription!.toJSON());
      }
    } catch (e) { leave(); setError(e instanceof Error ? e.message : "Microphone permission denied."); }
    finally { setJoining(false); }
  };
  const toggleMute = () => { stream.current?.getAudioTracks().forEach(t => { t.enabled = muted; }); setMuted(!muted); };
  const enableAudio = () => { void Promise.all([...audio.current.values()].map(a => a.play())).then(() => setError("")).catch(() => setError("Your browser is still blocking audio.")); };
  return { joined, joining, muted, connected, error, join, leave, toggleMute, enableAudio };
}
