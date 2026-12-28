/**
 * SBI Sentinel — the branch security-operations feed.
 *
 * Drawn in plain 2D canvas so it costs no extra 3D rendering: the in-world
 * TV above the entrance doors shows it as a CanvasTexture refreshed at 4 Hz,
 * and tapping the screen opens a console panel that draws the same feed
 * larger. Camera tiles are schematic floor plans with live dots for the
 * visitor, Eva and everyone else in the branch, plus sensor status and a
 * scrolling security ticker — the same picture a central monitoring room
 * would watch, kept honest to the branch's real state.
 */

export type SentinelKind = "you" | "eva" | "person";

export interface SentinelCast {
  x: number;
  y: number;
  z: number;
  kind: SentinelKind;
}

export interface SentinelState {
  /** Token currently being served (the NOW SERVING number). */
  serving: number;
  /** Everyone the cameras can see, visitor first. */
  cast: SentinelCast[];
  vaultOpen: boolean;
  staffOpen: boolean;
  /** Epoch ms — drives the clock, REC blink, sweep and ticker. */
  t: number;
}

interface Tile {
  id: string;
  label: string;
  x0: number;
  x1: number;
  z0: number;
  z1: number;
  /** 0 ground floor, 1 first floor. */
  floor: 0 | 1;
  marks: { x: number; z: number; label: string }[];
}

const TILES: Tile[] = [
  {
    id: "CAM 01",
    label: "ENTRANCE LOBBY",
    x0: -12, x1: 12, z0: 5.5, z1: 12.2, floor: 0,
    marks: [
      { x: 0, z: 11.7, label: "ENTRY" },
      { x: -3.8, z: 10, label: "TOKEN" },
      { x: 5.4, z: 8.6, label: "ARCH" },
    ],
  },
  {
    id: "CAM 02",
    label: "BANKING HALL",
    x0: -17, x1: 17, z0: -5, z1: 10, floor: 0,
    marks: [
      { x: 14.5, z: 2, label: "COUNTERS" },
      { x: -12, z: -3, label: "LOUNGE" },
      { x: -2, z: 8.4, label: "RECEPTION" },
    ],
  },
  {
    id: "CAM 03",
    label: "COUNTERS & VAULT",
    x0: -4, x1: 20, z0: -14.2, z1: 3, floor: 0,
    marks: [
      { x: 0, z: -12.6, label: "VAULT" },
      { x: 17, z: -4, label: "TELLERS" },
      { x: 7.4, z: -7.4, label: "CASH OFFICE" },
    ],
  },
  {
    id: "CAM 04",
    label: "FIRST FLOOR",
    x0: -20, x1: 20, z0: -14.2, z1: 12.2, floor: 1,
    marks: [
      { x: 12, z: -7.5, label: "MANAGER" },
      { x: -9.6, z: -10, label: "CONFERENCE" },
      { x: -10, z: 3, label: "PREMIUM" },
    ],
  },
];

const pad2 = (n: number): string => String(n).padStart(2, "0");

function clockOf(t: number): string {
  const d = new Date(t);
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
}

function dateOf(t: number): string {
  const d = new Date(t);
  const mon = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"][d.getMonth()];
  return `${pad2(d.getDate())} ${mon} ${d.getFullYear()}`;
}

type ChipTone = "ok" | "warn" | "info";
const CHIP_COLOR: Record<ChipTone, string> = { ok: "#3ddc84", warn: "#ffb020", info: "#57c8ff" };

export function drawSentinel(ctx: CanvasRenderingContext2D, w: number, h: number, s: SentinelState): void {
  const u = w / 1024;
  const blink = s.t % 1000 < 550;

  // --- backdrop -------------------------------------------------------------
  ctx.fillStyle = "#04070d";
  ctx.fillRect(0, 0, w, h);

  // --- header ---------------------------------------------------------------
  ctx.fillStyle = "#0a1626";
  ctx.fillRect(0, 0, w, 54 * u);
  ctx.fillStyle = "#1d3a5f";
  ctx.fillRect(0, 54 * u, w, 1.5 * u);
  // gold sentinel dot in a ring
  ctx.strokeStyle = "#f2b632";
  ctx.lineWidth = 1.6 * u;
  ctx.beginPath();
  ctx.arc(30 * u, 27 * u, 10 * u, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "#f2b632";
  ctx.beginPath();
  ctx.arc(30 * u, 27 * u, 4 * u, 0, Math.PI * 2);
  ctx.fill();
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#ffffff";
  ctx.font = `700 ${24 * u}px Arial`;
  ctx.fillText("SBI SENTINEL", 52 * u, 31 * u);
  ctx.fillStyle = "#7fb0ff";
  ctx.font = `600 ${9.5 * u}px Arial`;
  ctx.fillText("SECURITY OPERATIONS · CENTRAL MONITORING · DIGITAL FLAGSHIP", 53 * u, 47 * u);
  // clock + date, right aligned left of the REC marker
  ctx.textAlign = "right";
  ctx.fillStyle = "#cfe8ff";
  ctx.font = `700 ${19 * u}px ui-monospace, Menlo, monospace`;
  ctx.fillText(clockOf(s.t), w - 128 * u, 30 * u);
  ctx.fillStyle = "#6f8fb8";
  ctx.font = `600 ${9.5 * u}px Arial`;
  ctx.fillText(dateOf(s.t), w - 128 * u, 47 * u);
  // REC
  if (blink) {
    ctx.fillStyle = "#ff5a4e";
    ctx.beginPath();
    ctx.arc(w - 104 * u, 22 * u, 5 * u, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.textAlign = "left";
  ctx.fillStyle = "#ff5a4e";
  ctx.font = `700 ${13 * u}px Arial`;
  ctx.fillText("REC", w - 94 * u, 27 * u);

  // --- camera tiles -----------------------------------------------------------
  const margin = 12 * u;
  const gap = 12 * u;
  const tileW = (w - margin * 2 - gap) / 2;
  const tileH = 196 * u;
  const top0 = 66 * u;
  const you = s.cast.find((c) => c.kind === "you");
  const youFloor = you && you.y >= 3.5 ? "1F" : "GF";

  TILES.forEach((tile, ti) => {
    const tx = margin + (ti % 2) * (tileW + gap);
    const ty = top0 + Math.floor(ti / 2) * (tileH + gap);
    drawTile(ctx, u, tile, tx, ty, tileW, tileH, s, blink);
  });

  // --- status bar -------------------------------------------------------------
  const barY = top0 + tileH * 2 + gap + 14 * u;
  const barH = h - barY - 12 * u;
  ctx.fillStyle = "#081426";
  ctx.fillRect(0, barY, w, barH);
  ctx.fillStyle = "#1d3a5f";
  ctx.fillRect(0, barY, w, 1.5 * u);

  const chips: [string, ChipTone][] = [
    ["CAMERAS 4/4 ONLINE", "ok"],
    ["FIRE PANEL OK", "ok"],
    [s.vaultOpen ? "VAULT OPEN" : "VAULT LOCKED", s.vaultOpen ? "warn" : "ok"],
    [s.staffOpen ? "STAFF AREAS OPEN" : "STAFF AREAS SECURED", s.staffOpen ? "warn" : "ok"],
    [`NOW SERVING T-${String(s.serving).padStart(3, "0")}`, "info"],
    [`YOU · ${youFloor}`, "info"],
  ];
  ctx.font = `600 ${11 * u}px Arial`;
  let cx = margin;
  const chipY = barY + 12 * u;
  const chipH = 27 * u;
  for (const [label, tone] of chips) {
    const cw = ctx.measureText(label).width + 34 * u;
    ctx.fillStyle = "#0a1a30";
    ctx.strokeStyle = "#22406b";
    ctx.lineWidth = 1.2 * u;
    ctx.beginPath();
    ctx.roundRect(cx, chipY, cw, chipH, 6 * u);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = CHIP_COLOR[tone];
    ctx.beginPath();
    ctx.arc(cx + 13 * u, chipY + chipH / 2, 4 * u, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#cfe3ff";
    ctx.textAlign = "left";
    ctx.fillText(label, cx + 24 * u, chipY + chipH / 2 + 4 * u);
    cx += cw + 8 * u;
  }

  // scrolling security ticker
  const tick =
    `ALL ZONES SECURE ★ VAULT ${s.vaultOpen ? "OPEN" : "LOCKED"} ★ NOW SERVING T-${String(s.serving).padStart(3, "0")} ★ ` +
    `ENTRANCE, HALL, COUNTER AND FIRST-FLOOR CAMERAS OPERATIONAL ★ SENTINEL CENTRAL MONITORING ★ `;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, barY + chipH + 22 * u, w, barH - chipH - 26 * u);
  ctx.clip();
  ctx.fillStyle = "#f2b632";
  ctx.font = `600 ${12.5 * u}px Arial`;
  ctx.textBaseline = "middle";
  const tw = ctx.measureText(tick).width;
  if (tw > 0) {
    let x = -((s.t / 45) % tw);
    while (x < w) {
      ctx.fillText(tick, x, barY + chipH + 22 * u + (barH - chipH - 26 * u) / 2);
      x += tw;
    }
  }
  ctx.restore();
  ctx.textBaseline = "alphabetic";

  // --- vignette ---------------------------------------------------------------
  const vg = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.42, w / 2, h / 2, Math.max(w, h) * 0.72);
  vg.addColorStop(0, "rgba(0,0,0,0)");
  vg.addColorStop(1, "rgba(0,0,0,0.18)");
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, w, h);
}

function drawTile(
  ctx: CanvasRenderingContext2D,
  u: number,
  tile: Tile,
  tx: number,
  ty: number,
  tw: number,
  th: number,
  s: SentinelState,
  blink: boolean,
): void {
  const grad = ctx.createLinearGradient(0, ty, 0, ty + th);
  grad.addColorStop(0, "#081426");
  grad.addColorStop(1, "#040a14");
  ctx.fillStyle = grad;
  ctx.fillRect(tx, ty, tw, th);
  ctx.strokeStyle = "#1d3a5f";
  ctx.lineWidth = 1.2 * u;
  ctx.strokeRect(tx, ty, tw, th);
  // corner brackets
  ctx.strokeStyle = "#3f6ea6";
  ctx.lineWidth = 2 * u;
  const bl = 14 * u;
  const corners: [number, number, number, number][] = [
    [tx, ty, 1, 1],
    [tx + tw, ty, -1, 1],
    [tx, ty + th, 1, -1],
    [tx + tw, ty + th, -1, -1],
  ];
  ctx.beginPath();
  for (const [x, y, dx, dy] of corners) {
    ctx.moveTo(x + dx * bl, y);
    ctx.lineTo(x, y);
    ctx.lineTo(x, y + dy * bl);
  }
  ctx.stroke();

  // tile header
  ctx.textAlign = "left";
  ctx.fillStyle = "#bcd6ff";
  ctx.font = `700 ${12.5 * u}px Arial`;
  ctx.fillText(`${tile.id} · ${tile.label}`, tx + 12 * u, ty + 21 * u);
  ctx.textAlign = "right";
  ctx.font = `700 ${10 * u}px Arial`;
  ctx.fillStyle = blink ? "#5dff9a" : "rgba(93,255,154,0.35)";
  ctx.fillText("● LIVE", tx + tw - 12 * u, ty + 20 * u);
  ctx.textAlign = "left";

  // plot area + world mapping (north up)
  const px = tx + 16 * u;
  const py = ty + 32 * u;
  const pw = tw - 32 * u;
  const ph = th - 48 * u;
  const mapX = (x: number): number => px + ((x - tile.x0) / (tile.x1 - tile.x0)) * pw;
  const mapY = (z: number): number => py + ph - ((z - tile.z0) / (tile.z1 - tile.z0)) * ph;

  // camera field-of-view wedge from the top-left corner
  ctx.fillStyle = "rgba(127,176,255,0.05)";
  ctx.beginPath();
  ctx.moveTo(px, py);
  ctx.lineTo(px + pw * 0.82, py + ph);
  ctx.lineTo(px + pw * 0.3, py + ph);
  ctx.closePath();
  ctx.fill();

  // floor grid + outline
  ctx.strokeStyle = "rgba(44,79,125,0.35)";
  ctx.lineWidth = 1 * u;
  ctx.beginPath();
  for (let i = 1; i < 4; i++) {
    ctx.moveTo(px + (pw * i) / 4, py);
    ctx.lineTo(px + (pw * i) / 4, py + ph);
    ctx.moveTo(px, py + (ph * i) / 4);
    ctx.lineTo(px + pw, py + (ph * i) / 4);
  }
  ctx.stroke();
  ctx.strokeStyle = "#2c4f7d";
  ctx.lineWidth = 1.6 * u;
  ctx.strokeRect(px, py, pw, ph);

  // landmarks
  ctx.font = `600 ${8.5 * u}px Arial`;
  for (const mk of tile.marks) {
    const mx = mapX(mk.x);
    const my = mapY(mk.z);
    ctx.strokeStyle = "#3a5d8a";
    ctx.setLineDash([4 * u, 3 * u]);
    ctx.lineWidth = 1.2 * u;
    ctx.strokeRect(mx - 13 * u, my - 6 * u, 26 * u, 12 * u);
    ctx.setLineDash([]);
    ctx.fillStyle = "#6f97c4";
    ctx.textAlign = "center";
    ctx.fillText(mk.label, mx, my - 9 * u);
    ctx.textAlign = "left";
  }

  // scan sweep
  const sweepY = py + ((s.t / 14) % ph);
  ctx.fillStyle = "rgba(255,255,255,0.045)";
  ctx.fillRect(px, sweepY, pw, 9 * u);

  // people
  for (const c of s.cast) {
    const onFloor = tile.floor === 0 ? c.y < 3 : c.y >= 3;
    if (!onFloor) continue;
    if (c.x < tile.x0 || c.x > tile.x1 || c.z < tile.z0 || c.z > tile.z1) continue;
    const dx = mapX(c.x);
    const dy = mapY(c.z);
    if (c.kind === "you") {
      ctx.fillStyle = "#57c8ff";
      ctx.beginPath();
      ctx.arc(dx, dy, 4.5 * u, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.6 * u;
      ctx.beginPath();
      ctx.arc(dx, dy, 7.5 * u, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#bfe9ff";
      ctx.font = `700 ${8.5 * u}px Arial`;
      ctx.fillText("YOU", dx + 10 * u, dy + 3 * u);
    } else if (c.kind === "eva") {
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.moveTo(dx, dy - 5 * u);
      ctx.lineTo(dx + 5 * u, dy);
      ctx.lineTo(dx, dy + 5 * u);
      ctx.lineTo(dx - 5 * u, dy);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillStyle = "rgba(255,176,32,0.92)";
      ctx.beginPath();
      ctx.arc(dx, dy, 3.2 * u, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // tile timestamp
  ctx.fillStyle = "#54749c";
  ctx.font = `600 ${9 * u}px ui-monospace, Menlo, monospace`;
  ctx.textAlign = "right";
  ctx.fillText(clockOf(s.t), tx + tw - 12 * u, ty + th - 8 * u);
  ctx.textAlign = "left";
}
