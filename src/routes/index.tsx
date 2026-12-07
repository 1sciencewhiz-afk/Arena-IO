import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowUpRight, Radio, Swords, Users } from "lucide-react";
import { ArcadeFighters } from "@/components/arena/ArcadeFighters";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { subscribeLobby, type LobbyRoom } from "@/lib/arena/lobby";
import {
  DEFAULT_CONFIG,
  MAP_SIZES,
  TERRAINS,
  GAME_MODES,
  encodeConfig,
  type MapSizeId,
  type RoomConfig,
} from "@/lib/arena/world";
import { useAuthUser, useProfile, signOut, useIsAdmin } from "@/lib/arena/auth";
import { useLoadout } from "@/lib/arena/loadout";
import { Armory } from "@/components/arena/Armory";
import { AdminPanel } from "@/components/arena/AdminPanel";
import { SuggestionForm } from "@/components/arena/SuggestionForm";
import { SuggestionAdmin } from "@/components/arena/SuggestionAdmin";

export const PUBLIC_ROOM_CODE = "PUBLIC";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Arena.io — 2D PvP Arena" },
      { name: "description", content: "Create or join a private arena and battle your friends in real time." },
      { property: "og:title", content: "Arena.io — 2D PvP Arena" },
      { property: "og:description", content: "Join the public arena, create private battles, and equip weapons and gear." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

function randomCode() {
  return Math.random().toString(36).slice(2, 7).toUpperCase();
}

function Index() {
  const navigate = useNavigate();
  const { userId, ready } = useAuthUser();
  const { profile } = useProfile(userId);
  const { loadout, update } = useLoadout(userId);
  const isAdmin = useIsAdmin(userId);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [roomName, setRoomName] = useState("");
  const [rooms, setRooms] = useState<LobbyRoom[]>([]);
  const [cfg, setCfg] = useState<RoomConfig>(DEFAULT_CONFIG);
  useEffect(() => subscribeLobby(setRooms), []);

  // Hydrate name on client to avoid SSR mismatch
  useEffect(() => {
    try { setName(localStorage.getItem("arena.name") ?? ""); } catch { /* ignore */ }
  }, []);

  // Sync nickname to username when signed in
  useEffect(() => {
    if (profile?.username) {
      setName(profile.username);
      try { localStorage.setItem("arena.name", profile.username); } catch { /* ignore */ }
    }
  }, [profile?.username]);

  const isGuest = !userId;
  const displayName = profile?.username ?? (name.trim() || "Guest");

  const go = (roomCode: string, customName?: string, cfg?: RoomConfig) => {
    const trimmed = name.trim() || `Player${Math.floor(Math.random() * 999)}`;
    try { localStorage.setItem("arena.name", trimmed); } catch { /* ignore */ }
    const upper = roomCode.toUpperCase();
    const finalName =
      upper === PUBLIC_ROOM_CODE
        ? "Public Arena"
        : (customName ?? roomName).trim() || `${trimmed}'s Arena`;
    try {
      sessionStorage.setItem(`arena.roomName.${upper}`, finalName);
      if (cfg && upper !== PUBLIC_ROOM_CODE) {
        sessionStorage.setItem(`arena.roomConfig.${upper}`, encodeConfig(cfg));
      }
    } catch { /* ignore */ }
    navigate({ to: "/room/$code", params: { code: upper } });
  };

  const publicRoom = rooms.find((r) => r.code === PUBLIC_ROOM_CODE);
  const otherRooms = rooms.filter((r) => r.code !== PUBLIC_ROOM_CODE);

  return (
    <div className="arcade-lobby min-h-screen bg-background px-4 text-foreground">
      <div className="mx-auto w-full max-w-6xl space-y-6 py-6 sm:py-8">
        {/* Account bar */}
        <div className="arcade-header flex flex-wrap items-center justify-between gap-2 pb-4 text-sm">
          <div className="flex items-center gap-2">
            <span className={`inline-block h-2 w-2 rounded-full ${userId ? "bg-primary" : "bg-foreground/30"}`} />
            <span className="text-foreground/70">
              {ready
                ? userId
                  ? <>Signed in as <span className="font-bold text-foreground">{displayName}</span></>
                  : <>Playing as <span className="font-bold text-foreground">Guest</span></>
                : "…"}
            </span>
            {isAdmin && (
              <span className="ml-1 rounded bg-accent px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-accent-foreground">
                Admin
              </span>
            )}
            <span className="ml-2 rounded-md bg-primary/10 px-2 py-0.5 font-mono text-xs font-bold text-primary">
              {loadout.killPoints} pts
            </span>
          </div>
          <div className="flex items-center gap-2">
            {userId ? (
              <Button size="sm" variant="ghost" onClick={() => signOut()}>Sign out</Button>
            ) : (
              <Link to="/login">
                <Button size="sm" variant="secondary">Sign in / Create account</Button>
              </Link>
            )}
          </div>
        </div>

        <div className="arcade-reveal relative flex flex-wrap items-center justify-between gap-3 py-2">
          <h1 className="arcade-title text-5xl font-black sm:text-6xl">
            ARENA<span className="text-primary">.io</span>
          </h1>
          <p className="text-sm text-muted-foreground">
            Real-time 2D PvP. Build your loadout, then jump in.
          </p>
          <Link
            to="/how-to-play"
            className="inline-flex items-center gap-2 text-sm font-bold text-primary underline-offset-4 hover:underline"
          >
            How to play →
          </Link>
        </div>

        {/* Public Arena CTA */}
        <Button
          onClick={() => go(PUBLIC_ROOM_CODE, "Public Arena")}
          className="arcade-entry arcade-reveal group relative flex h-auto min-h-36 w-full justify-between gap-3 overflow-hidden rounded-lg border-0 p-5 text-left whitespace-normal transition-transform sm:p-7"
        >
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Radio className="h-5 w-5" />
              <span className="text-xl font-black sm:text-2xl">PUBLIC ARENA</span>
              <span className="rounded bg-arena-ink/10 px-2 py-1 text-[10px] font-bold uppercase text-arena-ink">
                No code needed
              </span>
            </div>
            <p className="mt-2 text-xs font-medium text-arena-ink/80">
              {publicRoom && publicRoom.players.length > 0
                ? `${publicRoom.players.length} player${publicRoom.players.length === 1 ? "" : "s"} in the arena: ${publicRoom.players.join(", ")}`
                : "Be the first one in — open to everyone."}
            </p>
          </div>
          <ArcadeFighters />
          <span className="relative flex shrink-0 items-center gap-2 rounded-md bg-arena-ink px-3 py-3 text-sm font-bold text-arena-paper sm:px-5">
            JOIN <ArrowUpRight />
          </span>
        </Button>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="arcade-panel space-y-4 p-5 sm:p-6">
            <h2 className="flex items-center gap-2 text-lg font-extrabold"><Swords className="h-5 w-5 text-primary" /> Private battle</h2>
            <div>
              <label className="mb-1.5 block text-xs uppercase tracking-wider text-muted-foreground">
                Nickname
              </label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                maxLength={16}
                disabled={!!userId}
                className="border-foreground/10 bg-background text-foreground"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs uppercase tracking-wider text-muted-foreground">
                Room name (optional)
              </label>
              <Input
                value={roomName}
                onChange={(e) => setRoomName(e.target.value)}
                placeholder="The Pit"
                maxLength={24}
                className="border-foreground/10 bg-background text-foreground"
              />
            </div>

            {/* Private room customisation */}
            <div className="space-y-3 border-y border-border py-4">
              <div className="text-xs uppercase tracking-wider text-muted-foreground">Room settings</div>

              <div className="space-y-1.5">
                <div className="text-[11px] text-muted-foreground">Terrain</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {TERRAINS.map((t) => (
                    <Button
                      variant="outline"
                      aria-pressed={cfg.terrain === t.id}
                      key={t.id}
                      type="button"
                      onClick={() => setCfg({ ...cfg, terrain: t.id })}
                      title={t.desc}
                      className={`rounded-lg border px-2 py-1.5 text-xs font-semibold transition ${
                        cfg.terrain === t.id
                          ? "border-primary bg-primary/20 text-foreground"
                          : "border-foreground/10 text-muted-foreground hover:border-foreground/30"
                      }`}
                    >
                      {t.label}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-[11px] text-muted-foreground">Map size</div>
                <div className="grid grid-cols-4 gap-1.5">
                  {(Object.keys(MAP_SIZES) as MapSizeId[]).map((s) => (
                    <Button
                      variant="outline"
                      aria-pressed={cfg.size === s}
                      key={s}
                      type="button"
                      onClick={() => setCfg({ ...cfg, size: s })}
                      className={`rounded-lg border px-1 py-1.5 text-[11px] font-semibold transition ${
                        cfg.size === s
                          ? "border-primary bg-primary/20 text-foreground"
                          : "border-foreground/10 text-muted-foreground hover:border-foreground/30"
                      }`}
                    >
                      {MAP_SIZES[s].label}
                    </Button>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-1 text-[11px] text-muted-foreground">Game mode</div>
                <div className="grid grid-cols-3 gap-2">
                  {GAME_MODES.map((m) => (
                    <Button
                      variant="outline"
                      aria-pressed={(cfg.mode ?? "classic") === m.id}
                      key={m.id}
                      type="button"
                      title={m.desc}
                      onClick={() => setCfg({ ...cfg, mode: m.id })}
                      className={`rounded-lg border px-2 py-1.5 text-xs font-semibold transition ${
                        (cfg.mode ?? "classic") === m.id ? "border-primary bg-primary/20" : "border-foreground/10 text-muted-foreground"
                      }`}
                    >
                      {m.label}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  type="button"
                  onClick={() => setCfg({ ...cfg, bots: !cfg.bots })}
                  className={`flex-1 rounded-lg border px-2 py-1.5 text-xs font-semibold transition ${
                    cfg.bots ? "border-primary bg-primary/20" : "border-foreground/10 text-muted-foreground"
                  }`}
                >
                  Bot squad {cfg.bots ? "ON" : "OFF"}
                </Button>
                <Button
                  variant="outline"
                  type="button"
                  onClick={() => setCfg({ ...cfg, pickups: !cfg.pickups })}
                  className={`flex-1 rounded-lg border px-2 py-1.5 text-xs font-semibold transition ${
                    cfg.pickups ? "border-primary bg-primary/20" : "border-foreground/10 text-muted-foreground"
                  }`}
                >
                  Pickups {cfg.pickups ? "ON" : "OFF"}
                </Button>
              </div>
            </div>

            <Button
              onClick={() => go(randomCode(), undefined, cfg)}
              className="h-12 w-full text-base font-bold"
            >
              Create private room
            </Button>

            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <div className="h-px flex-1 bg-foreground/10" />
              OR
              <div className="h-px flex-1 bg-foreground/10" />
            </div>

            <div className="space-y-2">
              <label className="block text-xs uppercase tracking-wider text-muted-foreground">
                Join with code
              </label>
              <div className="flex gap-2">
                <Input
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="ABCDE"
                  maxLength={6}
                  className="border-foreground/10 bg-background font-mono uppercase tracking-widest text-foreground"
                />
                <Button variant="secondary" disabled={!code.trim()} onClick={() => go(code.trim())}>
                  Join
                </Button>
              </div>
            </div>
          </div>

          <div className="arcade-panel arcade-panel-coral p-5 sm:p-6">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-extrabold text-foreground">
                <Users className="h-5 w-5 text-arena-coral" /> Private rooms
              </h2>
              <span className="text-xs text-muted-foreground">{otherRooms.length} live</span>
            </div>
            <ul className="max-h-[420px] space-y-2 overflow-y-auto pr-1">
              {otherRooms.map((r) => (
                <li
                  key={r.code}
                  className="flex items-center justify-between gap-3 rounded-lg border border-foreground/10 bg-background/40 p-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate font-bold">{r.name}</span>
                      <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                        {r.code}
                      </span>
                    </div>
                    <div className="mt-0.5 truncate text-xs text-muted-foreground">
                      {r.players.length} player{r.players.length === 1 ? "" : "s"} ·{" "}
                      {r.players.join(", ")}
                    </div>
                  </div>
                  <Button size="sm" onClick={() => go(r.code, r.name)}>
                    Join
                  </Button>
                </li>
              ))}
              {otherRooms.length === 0 && (
                <li className="rounded-lg border border-dashed border-foreground/10 p-6 text-center text-xs text-muted-foreground">
                  No private rooms. Create one to get started.
                </li>
              )}
            </ul>
          </div>
        </div>

        {/* Armory */}
        <Armory loadout={loadout} update={update} isGuest={isGuest} />

        <SuggestionForm userId={userId} username={profile?.username ?? name} />

        {isAdmin && <AdminPanel />}

        {isAdmin && <SuggestionAdmin />}

        {profile?.banned && (
          <p className="text-center text-xs font-bold text-destructive">
            Your account has been banned. You cannot join matches.
          </p>
        )}

        {isGuest && ready && (
          <p className="text-center text-[11px] text-muted-foreground">
            Playing as guest — <Link to="/login" className="font-semibold text-primary underline-offset-4 hover:underline">create an account</Link> to save your loadout across devices.
          </p>
        )}
      </div>
    </div>
  );
}
