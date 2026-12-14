import { useEffect, useMemo, useRef, useState } from "react";
import {
  BASE_BOSS_VECTOR,
  BOSS_MAX_HP,
  CHARACTERS,
  RAID_DURATION,
  type Character,
} from "../data/characters";
import {
  Check,
  Droplet,
  Flame,
  Pause,
  Play,
  Snowflake,
  Sword,
  X,
} from "lucide-react";
import { Matrix } from "./Matrix";

const slots = [
  { x: 185, y: 120 },
  { x: 110, y: 215 },
  { x: 185, y: 275 },
];
const boss = { x: 615, y: 215, size: 135 };
const cardPanel = "";

type Projectile = {
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  progress: number;
  color: string;
  damage: number;
  multiplier: number;
};
type FloatingText = {
  x: number;
  y: number;
  label: string;
  effect: string;
  color: string;
  alpha: number;
};
type Runtime = {
  running: boolean;
  paused: boolean;
  elapsed: number;
  hp: number;
  attackTimers: number[];
  projectiles: Projectile[];
  floating: FloatingText[];
  hurt: number;
  draggedId: string | null;
  hoveredSlot: number;
};
type RaidView = {
  running: boolean;
  paused: boolean;
  elapsed: number;
  hp: number;
  result: "win" | "loss" | null;
};

const initialRuntime = (): Runtime => ({
  running: false,
  paused: false,
  elapsed: 0,
  hp: BOSS_MAX_HP,
  attackTimers: [0, 0, 0],
  projectiles: [],
  floating: [],
  hurt: 0,
  draggedId: null,
  hoveredSlot: -1,
});
const initialView: RaidView = {
  running: false,
  paused: false,
  elapsed: 0,
  hp: BOSS_MAX_HP,
  result: null,
};
const formatNumber = (value: number) => value.toLocaleString("en-US");
const formatClock = (seconds: number) => {
  const totalSeconds = Math.floor(seconds);
  return `${String(Math.floor(totalSeconds / 60)).padStart(2, "0")}:${String(totalSeconds % 60).padStart(2, "0")}`;
};

function calculateMatrix(ids: string[]) {
  const active = ids
    .map((id) => CHARACTERS.find((char) => char.id === id))
    .filter((char): char is Character => Boolean(char));
  const buff = active.reduce((sum, char) => sum + char.buffAll, 0);
  const vectorB = BASE_BOSS_VECTOR.map((value) =>
    Number((value + buff).toFixed(2)),
  );
  const matrix = Array.from({ length: 3 }, (_, i) => {
    const row = [0, 0, 0];
    const char = active[i];
    if (char && char.dmgPerHit && char.elementIdx >= 0)
      row[char.elementIdx] = Math.round(char.dmgPerHit / char.interval);
    return row;
  });
  const vectorD = matrix.map((row) =>
    Math.round(row.reduce((total, value, i) => total + value * vectorB[i], 0)),
  );
  return {
    active,
    buff,
    vectorB,
    matrix,
    vectorD,
    totalDps: vectorD.reduce((sum, value) => sum + value, 0),
  };
}

function drawCube(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
  isBoss = false,
  hurt = false,
) {
  ctx.save();
  ctx.fillStyle = "#cbd5e1";
  ctx.beginPath();
  ctx.ellipse(x, y + size * 0.48, size * 0.68, size * 0.16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = hurt ? "#fff" : color;
  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = isBoss ? 4.5 : 3.5;
  ctx.beginPath();
  ctx.roundRect(x - size / 2, y - size / 2, size, size, isBoss ? 12 : 8);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,.85)";
  ctx.lineWidth = isBoss ? 4.5 : 3;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - size * 0.34, y - size * 0.22);
  ctx.lineTo(x - size * 0.34, y - size * 0.34);
  ctx.lineTo(x - size * 0.22, y - size * 0.34);
  ctx.stroke();
  const offset = isBoss ? -size * 0.14 : size * 0.16;
  for (const eyeX of [offset - size * 0.16, offset + size * 0.16]) {
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(x + eyeX, y - size * 0.02, isBoss ? 8 : 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(
      x + eyeX + (isBoss ? -2.5 : 1.8),
      y - size * 0.04,
      2,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
  if (isBoss) {
    ctx.fillStyle = "#f59e0b";
    ctx.strokeStyle = "#92400e";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x - 28, y - size / 2 - 4);
    ctx.lineTo(x - 34, y - size / 2 - 32);
    ctx.lineTo(x - 14, y - size / 2 - 18);
    ctx.lineTo(x, y - size / 2 - 38);
    ctx.lineTo(x + 14, y - size / 2 - 18);
    ctx.lineTo(x + 34, y - size / 2 - 32);
    ctx.lineTo(x + 28, y - size / 2 - 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.save();
    ctx.translate(x + size * 0.45, y + size * 0.25);
    ctx.rotate(-Math.PI / 4);
    ctx.fillStyle = "#93c5fd";
    ctx.strokeStyle = "#1e3a8a";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -22);
    ctx.lineTo(4, -4);
    ctx.lineTo(-4, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#d97706";
    ctx.fillRect(-7, -4, 14, 3);
    ctx.fillRect(-2, -1, 4, 8);
    ctx.restore();
  }
  ctx.restore();
}

function CharacterCard({
  character,
  slot,
  running,
  onToggle,
  onDragStart,
  onDragEnd,
}: {
  character: Character;
  slot: number;
  running: boolean;
  onToggle: () => void;
  onDragStart: (event: React.DragEvent<HTMLDivElement>) => void;
  onDragEnd: () => void;
}) {
  const selected = slot !== -1;
  const stat = character.dmgPerHit
    ? `${formatNumber(character.dmgPerHit)} DMG / ${character.interval.toFixed(1)} dtk (${formatNumber(Math.round(character.dmgPerHit / character.interval))} DPS)`
    : `Buff Resistensi All Elemen +${character.buffAll.toFixed(1)}x`;
  return (
    <div
      onClick={onToggle}
      className={`group relative p-3.5 rounded-2xl border transition-all select-none flex flex-col items-center justify-center ${running ? "opacity-60 cursor-not-allowed" : "cursor-grab active:cursor-grabbing"} ${selected ? "" : ""}`}
    >
      <div className="w-full flex items-center justify-between mb-2">
        <span
          className={`p-2 flex gap-2 items-center rounded font-bold border ${character.badgeColor}`}
        >
          {character.element === "Api" ? (
            <Flame />
          ) : character.element === "Air" ? (
            <Droplet />
          ) : (
            <Snowflake />
          )}{" "}
          {character.element}
        </span>
      </div>
      <div
        draggable={!running}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
        className="relative my-2 flex items-center justify-center"
      >
        <div
          className="w-16 h-16 rounded-xl border-[3px] border-slate-950 shadow-md relative flex items-center justify-center"
          style={{ backgroundColor: character.avatarHex }}
        >
          <div className="absolute top-1.5 left-1.5 w-2.5 h-2.5 border-t-2 border-l-2 border-white/80 rounded-tl" />
          <div className="flex gap-2.5 translate-x-1">
            {[0, 1].map((eye) => (
              <span
                key={eye}
                className="w-2.5 h-3 bg-slate-950 rounded-full relative"
              >
                <i className="w-1 h-1 bg-white rounded-full absolute top-0.5 right-0.5" />
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className="text-center mt-1">
        <div className="font-bold  text-sm leading-tight">{character.name}</div>
        <div className="text-[11px] font-mono text-slate-400">
          {character.role}
        </div>
      </div>
      <div className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute top-full left-1/2 -translate-x-1/2 mb-2 w-60 bg-white/95 border border-slate-500/50 rounded-xl p-3 shadow-2xl z-30 text-left">
        <div className="font-bold text-xs mb-1">
          {character.name} ({character.role})
        </div>
        <div className="text-[11px] font-mono text-amber-600 font-semibold mb-1">
          {stat}
        </div>
        <p className="text-[11px] text-slate-700">{character.desc}</p>
        <div className="mt-1.5 pt-1 border-t border-slate-800 text-[10px] font-mono text-slate-600">
          {selected
            ? "Klik untuk lepas atau seret ke slot lain"
            : "Seret ke arena atau klik untuk pasang"}
        </div>
      </div>
    </div>
  );
}

function BattleArena({
  canvasRef,
  runtime,
  onAssign,
  onHover,
  onStartDrag,
  onClearDrag,
}: {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  runtime: React.MutableRefObject<Runtime>;
  onAssign: (id: string, slot: number) => void;
  onHover: (slot: number) => void;
  onStartDrag: (slot: number) => void;
  onClearDrag: () => void;
  view: RaidView;
}) {
  const coordinates = (event: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) * 800) / rect.width,
      y: ((event.clientY - rect.top) * 360) / rect.height,
    };
  };
  const slotAt = (x: number, y: number) =>
    slots.findIndex((slot) => Math.hypot(x - slot.x, y - slot.y) <= 48);
  return (
    <div className={cardPanel}>
      <div className="relative w-full h-1/2 rounded-xl overflow-hidden border-2 border-slate-700 shadow-inner">
        <canvas
          ref={canvasRef}
          width={800}
          height={360}
          className="w-full h-full block"
          onDragOver={(event) => {
            event.preventDefault();
            const point = coordinates(event);
            onHover(slotAt(point.x, point.y));
          }}
          onDragLeave={() => onHover(-1)}
          onDrop={(event) => {
            event.preventDefault();
            const point = coordinates(event);
            const index = slotAt(point.x, point.y);
            const id =
              event.dataTransfer.getData("text/plain") ||
              runtime.current.draggedId;
            if (id && index >= 0) onAssign(id, index);
            onClearDrag();
            onHover(-1);
          }}
          onMouseDown={(event) => {
            const point = coordinates(event);
            const index = slotAt(point.x, point.y);
            onStartDrag(index);
            onHover(index);
          }}
          onMouseMove={(event) => {
            const point = coordinates(event);
            const index = slotAt(point.x, point.y);
            event.currentTarget.style.cursor = index >= 0 ? "grab" : "default";
            onHover(
              runtime.current.draggedId ? index : runtime.current.hoveredSlot,
            );
          }}
          onMouseUp={(event) => {
            const id = runtime.current.draggedId;
            const point = coordinates(event);
            const index = slotAt(point.x, point.y);
            if (id && index >= 0) onAssign(id, index);
            onClearDrag();
            onHover(-1);
          }}
          aria-label="Arena RPG dan slot karakter"
        />
      </div>
    </div>
  );
}

export function RpgSimulation() {
  const [party, setParty] = useState<string[]>([]);
  const [view, setView] = useState<RaidView>(initialView);
  const partyRef = useRef(party);
  const runtime = useRef<Runtime>(initialRuntime());
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const matrix = useMemo(() => calculateMatrix(party), [party]);
  useEffect(() => {
    partyRef.current = party;
  }, [party]);

  const assign = (id: string, slot: number) => {
    if (runtime.current.running || slot < 0 || slot > 2) return;
    const next = [...partyRef.current];
    const existing = next.indexOf(id);
    if (existing >= 0) {
      const current = next[slot];
      next[slot] = id;
      if (current) next[existing] = current;
      else next.splice(existing, 1);
    } else next[slot] = id;
    setParty(next.filter(Boolean).slice(0, 3));
  };
  const toggleCharacter = (id: string) => {
    if (runtime.current.running) return;
    const current = partyRef.current;
    if (current.includes(id)) setParty(current.filter((item) => item !== id));
    else if (current.length < 3) setParty([...current, id]);
  };
  const stopRaid = (result: "win" | "loss" | null) => {
    const game = runtime.current;
    game.running = false;
    game.paused = false;
    setView({
      running: false,
      paused: false,
      elapsed: game.elapsed,
      hp: game.hp,
      result,
    });
  };
  const resetRaid = () => {
    runtime.current = initialRuntime();
    setView(initialView);
  };
  const startRaid = () => {
    if (partyRef.current.length < 1 || runtime.current.running) return;
    runtime.current = { ...initialRuntime(), running: true };
    setView({ ...initialView, running: true });
  };
  const togglePause = () => {
    const game = runtime.current;
    if (!game.running) return;
    game.paused = !game.paused;
    setView((current) => ({ ...current, paused: game.paused }));
  };
  const hoverSlot = (slot: number) => {
    runtime.current.hoveredSlot = slot;
  };
  const startSlotDrag = (slot: number) => {
    runtime.current.draggedId =
      slot >= 0 ? (partyRef.current[slot] ?? null) : null;
  };
  const clearDrag = () => {
    runtime.current.draggedId = null;
  };

  useEffect(() => {
    const timer = window.setInterval(() => {
      const game = runtime.current;
      if (!game.running || game.paused) return;
      game.elapsed = Math.min(
        RAID_DURATION,
        Number((game.elapsed + 0.1).toFixed(1)),
      );
      const active = partyRef.current
        .map((id) => CHARACTERS.find((char) => char.id === id))
        .filter((char): char is Character => Boolean(char));
      const buff = active.reduce((sum, char) => sum + char.buffAll, 0);
      active.forEach((character, i) => {
        if (!character.dmgPerHit || !character.interval) return;
        game.attackTimers[i] = Number((game.attackTimers[i] + 0.1).toFixed(1));
        if (game.attackTimers[i] >= character.interval) {
          game.attackTimers[i] = 0;
          const multiplier = BASE_BOSS_VECTOR[character.elementIdx] + buff;
          game.projectiles.push({
            startX: slots[i].x + 28,
            startY: slots[i].y,
            targetX: boss.x - boss.size / 2 + 12,
            targetY: boss.y + (i - 1) * 18,
            progress: 0,
            color: character.projHex,
            damage: Math.round(character.dmgPerHit * multiplier),
            multiplier,
          });
        }
      });
      if (game.hp <= 0) stopRaid("win");
      else if (game.elapsed >= RAID_DURATION) stopRaid("loss");
      else
        setView((current) => ({
          ...current,
          elapsed: game.elapsed,
          hp: game.hp,
        }));
    }, 100);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    let raf = 0;
    let frame = 0;
    const render = () => {
      const game = runtime.current;
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, 800, 360);
      ctx.fillStyle = "#9ca3af";
      ctx.fillRect(0, 324, 800, 36);
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.roundRect(16, 14, 104, 34, 8);
      ctx.fill();
      ctx.fillStyle = "#f8fafc";
      ctx.font = 'bold 16px "JetBrains Mono", monospace';
      ctx.textAlign = "center";
      ctx.fillText(formatClock(30 - game.elapsed), 68, 37);
      const barWidth = 290;
      ctx.fillStyle = "#0f172a";
      ctx.font = 'bold 13px "JetBrains Mono", monospace';
      ctx.textAlign = "center";
      ctx.fillText(
        `${formatNumber(game.hp)} / ${formatNumber(BOSS_MAX_HP)}`,
        boss.x,
        51,
      );
      ctx.fillText(`Big Bad Blix`, boss.x, 320);
      ctx.fillStyle = "#9ca3af";
      ctx.fillRect(boss.x - barWidth / 2, 58, barWidth, 22);
      ctx.fillStyle = "#f87171";
      ctx.fillRect(
        boss.x - barWidth / 2,
        58,
        barWidth * Math.max(0, game.hp / BOSS_MAX_HP),
        22,
      );
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 3.5;
      ctx.strokeRect(boss.x - barWidth / 2, 58, barWidth, 22);
      if (game.hurt > 0 && !game.paused) game.hurt--;
      drawCube(ctx, boss.x, boss.y, boss.size, "#22d3ee", true, game.hurt > 0);
      for (let i = 0; i < 3; i++) {
        const pos = slots[i];
        if (!game.running) {
          ctx.strokeStyle = game.hoveredSlot === i ? "#4f46e5" : "#94a3b8";
          ctx.lineWidth = game.hoveredSlot === i ? 3 : 2;
          ctx.setLineDash([5, 5]);
          ctx.beginPath();
          ctx.ellipse(pos.x, pos.y + 24, 42, 13, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }
        const character = CHARACTERS.find(
          (char) => char.id === partyRef.current[i],
        );
        if (character) {
          drawCube(ctx, pos.x, pos.y, 52, character.avatarHex);
          ctx.fillStyle = "#334155";
          ctx.font = 'bold 11px "JetBrains Mono", monospace';
          ctx.textAlign = "center";
          ctx.fillText(character.name, pos.x, pos.y + 44);
        } else {
          ctx.fillStyle = "#64748b";
          ctx.font = 'bold 11px "JetBrains Mono", monospace';
          ctx.textAlign = "center";
          ctx.fillText(`DROP SLOT ${i + 1}`, pos.x, pos.y + 28);
        }
      }
      for (let i = game.projectiles.length - 1; i >= 0; i--) {
        const projectile = game.projectiles[i];
        if (!game.paused) projectile.progress += 0.085;
        const x =
          projectile.startX +
          (projectile.targetX - projectile.startX) * projectile.progress;
        const arc = Math.sin(projectile.progress * Math.PI) * 35;
        const y =
          projectile.startY +
          (projectile.targetY - projectile.startY) * projectile.progress -
          arc;
        ctx.save();
        ctx.strokeStyle = projectile.color;
        ctx.lineWidth = 2.5;
        ctx.globalAlpha = 0.5;
        ctx.beginPath();
        ctx.moveTo(x - 24, y + 6);
        ctx.quadraticCurveTo(x - 12, y - 10, x, y);
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.fillStyle = projectile.color;
        ctx.beginPath();
        ctx.ellipse(x, y, 13, 8, -0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        if (!game.paused && projectile.progress >= 1) {
          game.hp = Math.max(0, game.hp - projectile.damage);
          game.hurt = 6;
          const effective =
            projectile.multiplier > 1
              ? "Effective"
              : projectile.multiplier < 1
                ? "Resist"
                : "Neutral";
          game.floating.push({
            x: boss.x - 45 + (Math.random() * 30 - 15),
            y: boss.y + 30,
            label: formatNumber(projectile.damage),
            effect: effective,
            color:
              projectile.multiplier > 1
                ? "#fb923c"
                : projectile.multiplier < 1
                  ? "#94a3b8"
                  : "#facc15",
            alpha: 1,
          });
          game.projectiles.splice(i, 1);
          if (game.hp <= 0 && game.running) stopRaid("win");
        }
      }
      for (let i = game.floating.length - 1; i >= 0; i--) {
        const text = game.floating[i];
        if (!game.paused) {
          text.y -= 0.7;
          text.alpha -= 0.018;
        }
        if (text.alpha <= 0) {
          game.floating.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = text.alpha;
        ctx.textAlign = "center";
        ctx.font = "bold 22px Inter, sans-serif";
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 4;
        ctx.strokeText(text.label, text.x, text.y);
        ctx.fillStyle = text.color;
        ctx.fillText(text.label, text.x, text.y);
        ctx.font = "bold 16px Inter, sans-serif";
        ctx.strokeText(text.effect, text.x, text.y + 21);
        ctx.fillText(text.effect, text.x, text.y + 21);
        ctx.restore();
      }
      if (game.paused) {
        ctx.fillStyle = "rgba(15,23,42,.35)";
        ctx.fillRect(0, 0, 800, 360);
        ctx.fillStyle = "#e9e9e9";
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 4;
        ctx.font = 'bold 22px "JetBrains Mono", monospace';
        ctx.textAlign = "center";
        ctx.strokeText("SIMULASI DIJEDA", 400, 180);
        ctx.fillText("SIMULASI DIJEDA", 400, 180);
      } else if (view.result) {
        const w = view.result === "win";
        const t = w ? "Raid Berhasil" : "Raid Gagal";
        ctx.fillStyle = w ? "rgba(0, 255, 42, 0.35)" : "rgba(42, 15, 15, 0.35)";
        ctx.fillRect(0, 0, 800, 360);
        ctx.fillStyle = "#e9e9e9";
        ctx.strokeStyle = w ? "#0c5f21" : "#9e1d1d";
        ctx.lineWidth = 4;
        ctx.font = 'bold 22px "JetBrains Mono", monospace';
        ctx.textAlign = "center";
        ctx.strokeText(t, 400, 180);
        ctx.fillText(t, 400, 180);
      }
      frame++;
      if (frame % 6 === 0) setView((current) => ({ ...current, hp: game.hp }));
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [view.result]);

  const estimatedDamage = matrix.totalDps * RAID_DURATION;
  const elementMap = [
    <span className="font-bold text-[#f97316]">Api</span>,
    <span className="font-bold text-[#2563eb]">Air</span>,
    <span className="font-bold text-[#22d3ee]">Es</span>,
  ];
  const mpText = [
    <span className="font-bold">Resist</span>,
    <span className="font-bold text-yellow-600">Neutral</span>,
    <span className="font-bold text-red-500">Effective</span>,
  ];
  return (
    <section className="flex flex-col gap-6 min-h-dvh  max-w-5xl mx-auto">
      <section className={cardPanel}>
        {!view.running ? (
          <>
            <div className="grid md:grid-cols-2">
              <section>
                <h3 className="text-2xl my-4">Detail Boss</h3>
                <div className="flex gap-4 items-center">
                  <div
                    className="w-32 h-32 rounded-xl border-[3px] border-slate-950 shadow-md relative flex items-center justify-center"
                    style={{ backgroundColor: "#22d3ee" }}
                  >
                    <div className="absolute top-1.5 left-1.5 w-2.5 h-2.5 border-t-4 border-l-4 border-white/80 rounded-tl" />
                    <div className="flex gap-2.5 -translate-x-6">
                      {[0, 1].map((eye) => (
                        <span
                          key={eye}
                          className="w-5 h-6 bg-slate-950 rounded-full relative"
                        >
                          <i className="w-2 h-2 bg-white rounded-full absolute top-0.5 right-0.5" />
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-2xl font-bold">Big Bad Blix</p>
                    <p className="text-xl">{BOSS_MAX_HP} HP</p>
                    <p className="text-xl flex items-center gap-2 text-[#227aee]">
                      <Snowflake />
                      Es
                    </p>
                  </div>
                </div>
              </section>
              <section>
                <h3 className="text-2xl my-4">Efektifitas Elemen</h3>
                <Matrix
                  rowLabel="Pertahanan"
                  colLabel="Serangan"
                  rowNames={elementMap}
                  colNames={elementMap}
                  values={[
                    [mpText[1], mpText[2], mpText[0]],
                    [mpText[0], mpText[1], mpText[2]],
                    [mpText[2], mpText[0], mpText[1]],
                  ]}
                />
                <p className="mt-4">DMG Multiplier</p>
                <table className="w-1/2">
                  <tr>
                    <td>{mpText[0]}</td>
                    <td>0.5x</td>
                  </tr>
                  <tr>
                    <td>{mpText[1]}</td>
                    <td>1x</td>
                  </tr>
                  <tr>
                    <td>{mpText[2]}</td>
                    <td>1.5x</td>
                  </tr>
                </table>
              </section>
            </div>
            <h3 className="text-2xl my-4">Pilih Anggota Party</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {CHARACTERS.map((character) => {
                const slot = party.indexOf(character.id);
                return (
                  <CharacterCard
                    key={character.id}
                    character={character}
                    slot={slot}
                    running={view.running}
                    onToggle={() => toggleCharacter(character.id)}
                    onDragStart={(event) => {
                      runtime.current.draggedId = character.id;
                      event.dataTransfer.setData("text/plain", character.id);
                    }}
                    onDragEnd={() => {
                      runtime.current.draggedId = null;
                      hoverSlot(-1);
                    }}
                  />
                );
              })}
            </div>
            <button
              onClick={startRaid}
              disabled={party.length < 1}
              className="disabled:opacity-50 p-4 w-full bg-green-500 text-white font-bold text-lg rounded-lg my-4 flex items-center justify-center gap-4"
            >
              <Sword /> Mulai Raid!
            </button>
          </>
        ) : (
          <div className="flex justify-center items-center gap-4">
            <button
              className="p-2 border-2 border-neutral-500 text-neutral-500 bg-white rounded-md"
              onClick={resetRaid}
            >
              <X />
            </button>
            <button
              className="p-2 border-2 border-neutral-500 text-neutral-500 bg-white rounded-md"
              onClick={togglePause}
            >
              {view.paused ? <Play /> : <Pause />}
            </button>
          </div>
        )}
        <ul className="list-disc list-inside text-xl font-bold font-mono">
          <p>Misi :</p>
          <li
            className={`flex items-center gap-2 ${view.result === "loss" ? "text-red-500 line-through" : view.result === "win" ? "text-green-500 line-through" : ""}`}
          >
            {" "}
            {view.result === "loss" ? (
              <X />
            ) : view.result === "win" ? (
              <Check />
            ) : (
              "-"
            )}{" "}
            Kalahkan Boss Dalam 30 Detik
          </li>
        </ul>
      </section>

      <BattleArena
        canvasRef={canvasRef}
        runtime={runtime}
        onAssign={assign}
        view={view}
        onHover={hoverSlot}
        onStartDrag={startSlotDrag}
        onClearDrag={clearDrag}
      />
      <MatrixSummary matrix={matrix} estimatedDamage={estimatedDamage} />
    </section>
  );
}

function MatrixSummary({
  matrix,
  estimatedDamage,
}: {
  matrix: ReturnType<typeof calculateMatrix>;
  estimatedDamage: number;
}) {
  const [showMatrix, setShowMatrix] = useState(false);
  return !showMatrix ? (
    <button
      onClick={() => setShowMatrix(true)}
      className="p-4 border text-2xl border-slate-400 bg-white rounded-xl"
    >
      Tampilkan Kalkulasi Matriks{" "}
    </button>
  ) : (
    <div
      className={`border p-4 border-slate-400 rounded-xl bg-white overflow-x-auto`}
    >
      <h3 className="text-2xl text-center my-4">
        Kalkulasi Hasil Damage yang dihasilkan Menggunakan Matriks
      </h3>
      <ul className="list-disc list-inside my-4">
        <li>
          <b>Matriks P</b>: Output DPS (Damage Per Detik) Party
        </li>
        <li>
          <b>Matriks B</b>: Elemen Resistensi Boss
        </li>
        <li>
          <b>Matriks D</b>: DPS Efektif Masing-masing Anggota
        </li>
      </ul>
      <div className="min-w-[760px] flex items-center justify-around gap-4 py-4 px-6">
        <div className="flex flex-col items-center border">
          <div className="mb-2 font-bold">Matriks P</div>
          <div className="font-mono mb-1 flex gap-6 pl-16">
            <span>Api</span>
            <span>Air</span>
            <span>es</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex flex-col gap-2 text-right font-mono pr-1">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-6 flex items-center justify-end">
                  {matrix.active[i]?.name ?? `Slot ${i + 1}`}
                </div>
              ))}
            </div>
            <div className="matrix-bracket font-mono text-lg">
              <div className="grid grid-cols-3 gap-x-5 gap-y-2 text-right font-bold text-sky-400">
                {matrix.matrix.flatMap((row, i) =>
                  row.map((value, j) => (
                    <div
                      key={`${i}-${j}`}
                      className={`h-6 flex items-center justify-end ${value ? "text-sky-400" : "text-slate-400"}`}
                    >
                      {value}
                    </div>
                  )),
                )}
              </div>
            </div>
          </div>
        </div>
        <span className="text-xl font-mono font-bold text-slate-500">×</span>
        <div className="flex flex-col items-center">
          <div className="mb-2 font-bold">Matriks B</div>
          <div className="font-mono mb-1 flex gap-6 pl-16 text-slate-400">
            <span>Api</span>
            <span>Air</span>
            <span className="text-amber-600">es</span>
          </div>
          <div className="matrix-bracket font-mono">
            <div className="grid grid-cols-3 gap-x-5 gap-y-2 text-right font-bold text-sky-400">
              <div className="flex flex-col gap-2 text-right font-bold text-slate-400">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="h-6">
                    0x
                  </div>
                ))}
              </div>
              <div className="flex flex-col gap-2 text-right font-bold text-slate-400">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="h-6">
                    0x
                  </div>
                ))}
              </div>
              <div className="flex flex-col gap-2 text-right font-bold text-amber-600">
                {matrix.vectorB.map((value, i) => (
                  <div key={i} className="h-6">
                    {value.toFixed(1)}x
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <span className="text-xl font-mono font-bold text-slate-500">=</span>
        <div className="flex flex-col items-center">
          <div className="mb-2 font-bold">Matriks D</div>
          <div className="matrix-bracket font-mono text-sm">
            <div className="flex flex-col gap-2 text-right font-bold text-emerald-400">
              {matrix.vectorD.map((value, i) => (
                <div key={i} className="h-6">
                  {formatNumber(value)}
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="border border-slate-400 p-4 font-mono text-right">
          <div className="">Total DPS Party</div>
          <div className="text-2xl font-bold  mt-0.5">
            {formatNumber(matrix.totalDps)}
          </div>
          <div className="mt-2">Estimasi 30 Detik:</div>
          <div
            className={`text-sm font-bold ${estimatedDamage >= BOSS_MAX_HP ? "text-emerald-400" : "text-rose-400"}`}
          >
            {formatNumber(estimatedDamage)} DMG
          </div>
        </div>
      </div>
    </div>
  );
}
