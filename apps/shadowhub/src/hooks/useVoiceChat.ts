import { useCallback, useEffect, useRef, useState } from "react";
import { voicePoll, voiceSignal, voiceLeave, VoicePollOutputType } from "zitejs/api";

type Person = VoicePollOutputType["participants"][0];
const ICE: RTCConfiguration = { iceServers: [{ urls: ["stun:stun.l.google.com:19302", "stun:stun1.l.google.com:19302"] }] };

export function useVoiceChat(roomId: string, myEmail: string) {
  const me = myEmail.toLowerCase();
  const [joined, setJoined] = useState(false);
  const [joining, setJoining] = useState(false);
  const [muted, setMuted] = useState(false);
  const [people, setPeople] = useState<Person[]>([]);
  const [speaking, setSpeaking] = useState<Record<string, boolean>>({});
  const local = useRef<MediaStream | null>(null);
  const peers = useRef(new Map<string, RTCPeerConnection>());
  const pendingIce = useRef(new Map<string, RTCIceCandidateInit[]>());
  const audios = useRef(new Map<string, HTMLAudioElement>());
  const meters = useRef(new Map<string, () => boolean>());
  const mutedRef = useRef(false);
  const activeRoom = useRef<string | null>(null);

  const send = (to: string, kind: "offer" | "answer" | "ice" | "bye", data: unknown) =>
    voiceSignal({ roomId: activeRoom.current || roomId, to, kind, payload: JSON.stringify(data) }).catch(console.error);

  const meter = (email: string, stream: MediaStream) => {
    try {
      const ctx = new AudioContext();
      const an = ctx.createAnalyser(); an.fftSize = 512;
      ctx.createMediaStreamSource(stream).connect(an);
      const buf = new Uint8Array(an.frequencyBinCount);
      meters.current.set(email, () => { an.getByteFrequencyData(buf); return buf.reduce((a, b) => a + b, 0) / buf.length > 18; });
    } catch { /* metering is optional */ }
  };

  const closePeer = (email: string) => {
    peers.current.get(email)?.close(); peers.current.delete(email);
    pendingIce.current.delete(email); meters.current.delete(email);
    const a = audios.current.get(email); if (a) { a.srcObject = null; a.remove(); audios.current.delete(email); }
  };

  const getPeer = (email: string) => {
    let pc = peers.current.get(email);
    if (pc) return pc;
    pc = new RTCPeerConnection(ICE);
    local.current?.getTracks().forEach((t) => pc!.addTrack(t, local.current!));
    pc.onicecandidate = (e) => { if (e.candidate) send(email, "ice", e.candidate.toJSON()); };
    pc.ontrack = (e) => {
      let a = audios.current.get(email);
      if (!a) { a = document.createElement("audio"); a.autoplay = true; document.body.appendChild(a); audios.current.set(email, a); }
      a.srcObject = e.streams[0]; a.play().catch(() => {});
      meter(email, e.streams[0]);
    };
    pc.onconnectionstatechange = () => { if (pc!.connectionState === "failed") closePeer(email); };
    peers.current.set(email, pc);
    return pc;
  };

  const flushIce = async (email: string, pc: RTCPeerConnection) => {
    for (const c of pendingIce.current.get(email) || []) await pc.addIceCandidate(c).catch(() => {});
    pendingIce.current.delete(email);
  };

  const handle = async (s: { kind: string; from: string; payload: string }) => {
    const data = JSON.parse(s.payload || "null");
    if (s.kind === "bye") return closePeer(s.from);
    if (s.kind === "offer") {
      const pc = getPeer(s.from);
      await pc.setRemoteDescription(data); await flushIce(s.from, pc);
      const ans = await pc.createAnswer(); await pc.setLocalDescription(ans);
      send(s.from, "answer", pc.localDescription);
    } else if (s.kind === "answer") {
      const pc = peers.current.get(s.from);
      if (pc && pc.signalingState === "have-local-offer") { await pc.setRemoteDescription(data); await flushIce(s.from, pc); }
    } else if (s.kind === "ice") {
      const pc = peers.current.get(s.from);
      if (pc?.remoteDescription) await pc.addIceCandidate(data).catch(() => {});
      else pendingIce.current.set(s.from, [...(pendingIce.current.get(s.from) || []), data]);
    }
  };

  const tick = useCallback(async () => {
    const r = await voicePoll({ roomId, muted: mutedRef.current });
    setPeople(r.participants);
    for (const s of r.signals) await handle(s).catch(console.error);
    const others = r.participants.map((p) => p.email).filter((e) => e !== me);
    for (const e of others) {
      if (!peers.current.has(e) && me < e) {
        const pc = getPeer(e);
        const offer = await pc.createOffer(); await pc.setLocalDescription(offer);
        send(e, "offer", pc.localDescription);
      }
    }
    for (const e of Array.from(peers.current.keys())) if (!others.includes(e)) closePeer(e);
  }, [roomId, me]); // eslint-disable-line react-hooks/exhaustive-deps

  const leave = useCallback(() => {
    for (const e of Array.from(peers.current.keys())) { send(e, "bye", null); closePeer(e); }
    local.current?.getTracks().forEach((t) => t.stop()); local.current = null;
    if (activeRoom.current) voiceLeave({ roomId: activeRoom.current }).catch(console.error);
    activeRoom.current = null;
    setJoined(false); setPeople([]); setSpeaking({});
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const join = async () => {
    setJoining(true);
    try {
      local.current = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
      meter(me, local.current);
      activeRoom.current = roomId;
      setJoined(true);
    } finally { setJoining(false); }
  };

  const toggleMute = () => {
    const m = !mutedRef.current; mutedRef.current = m; setMuted(m);
    local.current?.getAudioTracks().forEach((t) => { t.enabled = !m; });
  };

  useEffect(() => {
    if (!joined) return;
    let alive = true;
    const loop = async () => { while (alive) { await tick().catch(console.error); await new Promise((r) => setTimeout(r, 1200)); } };
    loop();
    const m = setInterval(() => {
      const next: Record<string, boolean> = {};
      meters.current.forEach((fn, e) => { next[e] = e === me ? !mutedRef.current && fn() : fn(); });
      setSpeaking(next);
    }, 200);
    const bye = () => { voiceLeave({ roomId }).catch(() => {}); };
    window.addEventListener("beforeunload", bye);
    return () => { alive = false; clearInterval(m); window.removeEventListener("beforeunload", bye); };
  }, [joined, tick, roomId, me]);

  // leave when switching rooms or unmounting
  const leaveRef = useRef(leave); leaveRef.current = leave;
  useEffect(() => () => leaveRef.current(), [roomId]);

  return { joined, joining, muted, people, speaking, join, leave, toggleMute };
}
