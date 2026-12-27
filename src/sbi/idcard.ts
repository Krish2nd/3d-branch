import * as THREE from "three";
import type { Job } from "../bank/staff";

/**
 * The staff identity card on its lanyard, as worn in the branch: a printed
 * blue SBI strap looped over the neck, a metal ring, and the card in its blue
 * holder — SBI logo, photograph, name, and designation in English and Hindi.
 * Built in the wearer's own space (origin at the card's top centre, +y up the
 * torso, +z out of the chest) so Avatar can hang it from the chest bone; the
 * returned pivot sits at the neck loop so the whole card can swing gently
 * from there as the wearer moves.
 */

export interface IdCardInfo {
  name: string;
  hindiName?: string;
  designation: string;
  hindiDesignation: string;
  /** Strap print variant (test-page selection; defaults to the sample-faithful one). */
  strap?: number;
}

/** Designation printed on the card, by the work they do. */
export const DESIGNATIONS: Record<Job, [string, string]> = {
  reception: ["Customer Relations Officer", "ग्राहक संबंध अधिकारी"],
  teller1: ["Cashier", "कैशियर"],
  teller2: ["Cashier", "कैशियर"],
  teller3: ["Cashier", "कैशियर"],
  teller4: ["Cashier", "कैशियर"],
  teller5: ["Cashier", "कैशियर"],
  acc_open: ["Assistant Manager (Accounts)", "सहायक प्रबंधक (खाते)"],
  loan: ["Assistant Manager (Loans)", "सहायक प्रबंधक (ऋण)"],
  cservice: ["Customer Service Officer", "ग्राहक सेवा अधिकारी"],
  insur: ["Assistant Manager (Insurance)", "सहायक प्रबंधक (बीमा)"],
  yono: ["Assistant Manager (Digital)", "सहायक प्रबंधक (डिजिटल)"],
  rm1: ["Relationship Manager", "संबंध प्रबंधक"],
  rm2: ["Relationship Manager", "संबंध प्रबंधक"],
  rm3: ["Assistant Manager (Home Loans)", "सहायक प्रबंधक (गृह ऋण)"],
  mgr: ["Branch Manager", "शाखा प्रबंधक"],
  credit: ["Assistant Manager (Credit)", "सहायक प्रबंधक (क्रेडिट)"],
  cash: ["Head Cashier", "मुख्य कैशियर"],
  ops: ["Assistant Manager (Operations)", "सहायक प्रबंधक (संचालन)"],
  premium: ["Relationship Manager", "संबंध प्रबंधक"],
  forex: ["Assistant Manager (Forex)", "सहायक प्रबंधक (विदेशी मुद्रा)"],
  trainer: ["Assistant Manager (Training)", "सहायक प्रबंधक (प्रशिक्षण)"],
};

/** Names for posts that have no named officer in the staff book yet. */
export const FALLBACK_NAMES: { name: string; hindi: string; female: boolean }[] = [
  { name: "Anita Desai", hindi: "अनीता देसाई", female: true },
  { name: "Sunil Pawar", hindi: "सुनील पवार", female: false },
  { name: "Meera Iyer", hindi: "मीरा अय्यर", female: true },
  { name: "Rajesh Khanna", hindi: "राजेश खन्ना", female: false },
  { name: "Geeta Menon", hindi: "गीता मेनन", female: true },
  { name: "Vijay Shetty", hindi: "विजय शेट्टी", female: false },
  { name: "Asha Bhatt", hindi: "आशा भट्ट", female: true },
  { name: "Mohan Lal", hindi: "मोहन लाल", female: false },
  { name: "Rekha Shah", hindi: "रेखा शाह", female: true },
  { name: "Kiran Malhotra", hindi: "किरण मल्होत्रा", female: false },
  { name: "Sunita Verma", hindi: "सुनीता वर्मा", female: true },
  { name: "Deepak Yadav", hindi: "दीपक यादव", female: false },
  { name: "Nita Kulkarni", hindi: "नीता कुलकर्णी", female: true },
  { name: "Prakash Jha", hindi: "प्रकाश झा", female: false },
];

/** Shrinks `px` until `text` fits `maxW` in the given font weight/family. */
function fitFont(ctx: CanvasRenderingContext2D, text: string, px: number, weight: number, maxW: number): number {
  let size = px;
  ctx.font = `${weight} ${size}px Arial, sans-serif`;
  while (size > 10 && ctx.measureText(text).width > maxW) {
    size -= 1;
    ctx.font = `${weight} ${size}px Arial, sans-serif`;
  }
  return size;
}

/** The card face, drawn as it is worn: blue holder, logo, photo, name band. */
function cardTexture(info: IdCardInfo, face?: HTMLImageElement): THREE.CanvasTexture {
  const W = 256, H = 392;
  const cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const ctx = cv.getContext("2d")!;
  const round = (x: number, y: number, w: number, h: number, r: number) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  };
  // Blue holder, corners rounded away to transparency.
  ctx.clearRect(0, 0, W, H);
  const holderGrad = ctx.createLinearGradient(0, 0, 0, H);
  holderGrad.addColorStop(0, "#1a68bd");
  holderGrad.addColorStop(1, "#0d4f96");
  ctx.fillStyle = holderGrad;
  round(1, 1, W - 2, H - 2, 26);
  ctx.fill();
  // The slot the ring passes through.
  ctx.fillStyle = "#06294f";
  round(W / 2 - 34, 20, 68, 13, 6);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.35)";
  round(W / 2 - 34, 30, 68, 3, 2);
  ctx.fill();
  // White card face.
  ctx.fillStyle = "#ffffff";
  round(15, 15, W - 30, H - 30, 16);
  ctx.fill();
  ctx.save();
  round(15, 15, W - 30, H - 30, 16);
  ctx.clip();
  // SBI logo: blue disc with the white keyhole.
  ctx.fillStyle = "#0056a8";
  ctx.beginPath(); ctx.arc(56, 72, 19, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.arc(56, 65, 6.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(51.5, 68); ctx.lineTo(60.5, 68); ctx.lineTo(59, 84); ctx.lineTo(53, 84); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#002a5c";
  ctx.font = "800 36px Arial, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("SBI", 84, 86);
  ctx.fillStyle = "#66788c";
  ctx.font = "11px Arial, sans-serif";
  ctx.fillText("The banker to every Indian", 86, 104);
  // Photograph: an oval portrait — hair, face, shirt — in a tone picked by name.
  let toneH = 0;
  for (const ch of info.name) toneH = (toneH * 31 + ch.codePointAt(0)!) >>> 0;
  const skin = ["#8d5a3b", "#c98d64", "#e0ac82", "#a06a42"][toneH % 4];
  const hair = ["#14100e", "#241a12", "#3a2a1a"][toneH % 3];
  ctx.fillStyle = "#d9e6f1";
  ctx.beginPath(); ctx.ellipse(128, 188, 62, 70, 0, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.beginPath(); ctx.ellipse(128, 188, 62, 70, 0, 0, Math.PI * 2); ctx.clip();
  if (face) {
    // The wearer's own portrait, cover-cropped into the oval.
    const k = Math.max(124 / face.width, 140 / face.height);
    ctx.drawImage(face, 128 - (face.width * k) / 2, 118, face.width * k, face.height * k);
    ctx.restore();
    ctx.strokeStyle = "#b9cede";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(128, 188, 62, 70, 0, 0, Math.PI * 2); ctx.stroke();
    // Name band below (shared path continues after this block via bandY) is
    // drawn by falling through: re-clip for the band.
    ctx.save();
    round(15, 15, W - 30, H - 30, 16);
    ctx.clip();
  } else {
  ctx.fillStyle = "#3a6ea5"; // shirt
  ctx.beginPath();
  ctx.moveTo(72, 258); ctx.lineTo(96, 212); ctx.lineTo(128, 228); ctx.lineTo(160, 212); ctx.lineTo(184, 258); ctx.closePath(); ctx.fill();
  ctx.fillStyle = skin; // neck and face
  ctx.fillRect(118, 196, 20, 22);
  ctx.beginPath(); ctx.ellipse(128, 176, 23, 27, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = hair; // hair over the top of the head
  ctx.beginPath(); ctx.ellipse(128, 158, 24, 16, 0, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillRect(104, 156, 48, 7);
  ctx.fillStyle = "rgba(20,12,8,0.75)"; // eyes, brows, mouth — quiet at card size
  ctx.fillRect(116, 176, 6, 2.4); ctx.fillRect(134, 176, 6, 2.4);
  ctx.fillRect(115, 171, 8, 1.8); ctx.fillRect(133, 171, 8, 1.8);
  ctx.fillRect(122, 192, 12, 2);
  }
  ctx.restore();
  ctx.strokeStyle = "#b9cede";
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(128, 188, 62, 70, 0, 0, Math.PI * 2); ctx.stroke();
  // Name band: name in English and Hindi, designation in Hindi and English.
  const bandY = 266;
  ctx.fillStyle = "#0a2e5c";
  ctx.fillRect(15, bandY, W - 30, H - 15 - bandY);
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffffff";
  fitFont(ctx, info.name, 27, 700, W - 52);
  ctx.fillText(info.name, W / 2, bandY + 30);
  ctx.fillStyle = "#bcd6f5";
  if (info.hindiName) {
    fitFont(ctx, info.hindiName, 17, 400, W - 52);
    ctx.fillText(info.hindiName, W / 2, bandY + 52);
  }
  ctx.fillStyle = "#dbe9fa";
  fitFont(ctx, info.hindiDesignation, 18, 400, W - 52);
  ctx.fillText(info.hindiDesignation, W / 2, bandY + 76);
  ctx.fillStyle = "#ffffff";
  fitFont(ctx, info.designation, 18, 600, W - 52);
  ctx.fillText(info.designation, W / 2, bandY + 99);
  ctx.fillStyle = "rgba(255,255,255,0.55)";
  ctx.fillRect(40, bandY + 11, W - 80, 1.5);
  ctx.restore();
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Vertical text reading up the strap, as printed on the real thing. */
function vText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, font: string, color: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-Math.PI / 2);
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

/**
 * The printed strap, in three attempts at the real design:
 * 0 — simple repeating wordmark; 1 — the sample-faithful one (roundel,
 * values, diagonal magenta slogan block); 2 — minimal blue with edge stripe.
 */
function strapTexture(variant: number): THREE.CanvasTexture {
  const W = 128, H = 512;
  const cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const ctx = cv.getContext("2d")!;
  if (variant === 1) {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, "#0d5cb4");
    grad.addColorStop(1, "#093f85");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
    // Diagonal magenta slogan block across the lower middle.
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
    ctx.translate(W / 2, 348);
    ctx.rotate(-0.42);
    const mg = ctx.createLinearGradient(-120, 0, 120, 0);
    mg.addColorStop(0, "#71187e");
    mg.addColorStop(0.55, "#a81c72");
    mg.addColorStop(1, "#c2187a");
    ctx.fillStyle = mg;
    ctx.fillRect(-140, -84, 280, 168);
    ctx.restore();
    // Small pink geometric marks near the ends.
    ctx.strokeStyle = "rgba(232,62,140,0.85)";
    ctx.lineWidth = 3;
    for (const [x, y] of [[16, 14], [92, 30], [20, 470], [88, 452]] as const) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(0.5); ctx.strokeRect(-11, -11, 22, 22); ctx.restore();
    }
    // Cyan roundel with the white keyhole, then SBI reading up the strap.
    ctx.fillStyle = "#00a9e0";
    ctx.beginPath(); ctx.arc(64, 56, 27, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(64, 48, 8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(58, 52); ctx.lineTo(70, 52); ctx.lineTo(67.5, 72); ctx.lineTo(60.5, 72); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    ctx.font = "9px Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("The banker to every Indian", 64, 108);
    vText(ctx, "SBI", 64, 152, "800 46px Arial, sans-serif", "#ffffff");
    vText(ctx, "Service | Transparency | Ethics", 42, 262, "600 17px Arial, sans-serif", "#ffffff");
    vText(ctx, "Politeness | Sustainability", 66, 262, "600 17px Arial, sans-serif", "#ffd23e");
    vText(ctx, "Digital First", 46, 340, "700 27px Arial, sans-serif", "#ff9f1c");
    vText(ctx, "Nation Always", 80, 352, "700 24px Arial, sans-serif", "#7ee081");
    vText(ctx, "Customer First", 58, 438, "700 27px Arial, sans-serif", "#ffffff");
  } else if (variant === 2) {
    ctx.fillStyle = "#0a55ad";
    ctx.fillRect(0, 0, W, H);
    const edge = ctx.createLinearGradient(W - 18, 0, W, 0);
    edge.addColorStop(0, "rgba(163,28,114,0)");
    edge.addColorStop(1, "rgba(163,28,114,0.9)");
    ctx.fillStyle = edge;
    ctx.fillRect(W - 18, 0, 18, H);
    vText(ctx, "SBI", 56, 128, "800 40px Arial, sans-serif", "#ffffff");
    ctx.fillStyle = "#00a9e0";
    ctx.beginPath(); ctx.arc(56, 58, 15, 0, Math.PI * 2); ctx.fill();
  } else {
    const grad = ctx.createLinearGradient(0, 0, W, 0);
    grad.addColorStop(0, "#0a4c97");
    grad.addColorStop(0.5, "#1265bd");
    grad.addColorStop(1, "#0a4c97");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "rgba(194,24,91,0.5)";
    ctx.fillRect(0, 120, W, 26);
    ctx.fillRect(0, 372, W, 26);
    ctx.textAlign = "center";
    for (const y of [40, 296]) {
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(38, y + 30, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#0a4c97";
      ctx.beginPath(); ctx.arc(38, y + 26, 3.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(36.2, y + 26, 3.6, 9);
      ctx.fillStyle = "#ffffff";
      ctx.font = "800 28px Arial, sans-serif";
      ctx.fillText("SBI", 74, y + 40);
    }
    ctx.fillStyle = "rgba(255,255,255,0.5)";
    ctx.font = "10px Arial, sans-serif";
    vText(ctx, "Digital First · Customer First", 64, 225, "10px Arial, sans-serif", "rgba(255,255,255,0.55)");
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, variant === 1 ? 1.15 : variant === 2 ? 2 : 1.25);
  tex.anisotropy = 4;
  return tex;
}

const strapMats = new Map<number, THREE.MeshStandardMaterial>();
const strapMaterial = (variant: number): THREE.MeshStandardMaterial => {
  let m = strapMats.get(variant);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ map: strapTexture(variant), roughness: 0.85, metalness: 0 });
    strapMats.set(variant, m);
  }
  return m;
};
const metalMat = new THREE.MeshStandardMaterial({ color: 0xb9c1c9, roughness: 0.35, metalness: 0.85 });
const holderSideMat = new THREE.MeshStandardMaterial({ color: 0x0d4f96, roughness: 0.55, metalness: 0 });
const holderBackMat = new THREE.MeshStandardMaterial({ color: 0xcfdfef, roughness: 0.7, metalness: 0 });
const cardGeo = new THREE.BoxGeometry(0.078, 0.118, 0.007);
const ringGeo = new THREE.TorusGeometry(0.0105, 0.0022, 8, 20);
const crimpGeo = new THREE.BoxGeometry(0.027, 0.038, 0.008);

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** A flat strap segment between two points of the mount space. */
function strapBetween(a: THREE.Vector3, b: THREE.Vector3, origin: THREE.Vector3, mat: THREE.Material): THREE.Mesh {
  const dir = b.clone().sub(a);
  const len = dir.length();
  const m = new THREE.Mesh(new THREE.BoxGeometry(0.021, len, 0.0022), mat);
  m.position.copy(a).add(b).multiplyScalar(0.5).sub(origin);
  dir.normalize();
  // Flat against the chest: width across, thickness along the mount's +z.
  const width = new THREE.Vector3().crossVectors(dir, V(0, 0, 1));
  if (width.lengthSq() < 1e-6) width.set(1, 0, 0); else width.normalize();
  const normal = new THREE.Vector3().crossVectors(width, dir).normalize();
  m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(width, dir, normal));
  m.castShadow = true;
  return m;
}

/**
 * The lanyard and card in mount space: origin at the chest where the mount
 * sits, +z out of the chest. The pivot is at the neck loop; hanging the mount
 * from the chest bone puts the strap ends at the sides of the neck, the metal
 * crimp and ring centred over the card's slot, and the card leaning back on
 * the chest below, swinging a few degrees about the pivot as the wearer moves.
 */
export function buildIdCard(info: IdCardInfo, strap = 1): { mount: THREE.Group; pivot: THREE.Group; repaintFace: (img: HTMLImageElement) => void } {
  const mount = new THREE.Group();
  mount.name = "idcard";
  const pivot = new THREE.Group();
  const neck = V(0, 0.135, -0.105);
  pivot.position.copy(neck);
  mount.add(pivot);
  const mat = strapMaterial(strap);

  const topL = V(-0.064, 0.138, -0.108), topR = V(0.064, 0.138, -0.108);
  // The strap hangs loosely on the chest: bowed out at mid-chest (a touch
  // uneven side to side, as a worn lanyard sits), and BOTH ends meet at ONE
  // point inside the crimp — the way a real strap loops through the metal.
  const midL = V(-0.103, 0.008, 0.030), midR = V(0.099, -0.004, 0.036);
  const join = V(0, -0.117, 0.030);
  const back = V(0, 0.15, -0.17);
  pivot.add(
    strapBetween(topL, midL, neck, mat),
    strapBetween(midL, join, neck, mat),
    strapBetween(topR, midR, neck, mat),
    strapBetween(midR, join, neck, mat),
    strapBetween(topL, back, neck, mat),
    strapBetween(topR, back, neck, mat)
  );

  // Metal crimp over the folded strap ends, then the ring through the slot.
  const crimp = new THREE.Mesh(crimpGeo, metalMat);
  crimp.position.copy(V(0, -0.104, 0.03).sub(neck));
  crimp.rotation.x = 0.12;
  crimp.castShadow = true;
  pivot.add(crimp);
  const ring = new THREE.Mesh(ringGeo, metalMat);
  ring.position.copy(V(0, -0.132, 0.03).sub(neck));
  ring.castShadow = true;
  pivot.add(ring);

  const faceMat = new THREE.MeshStandardMaterial({ map: cardTexture(info), roughness: 0.55, metalness: 0, transparent: true, alphaTest: 0.4 });
  const card = new THREE.Mesh(cardGeo, [holderSideMat, holderSideMat, holderSideMat, holderSideMat, faceMat, holderBackMat]);
  card.position.copy(V(0, -0.194, 0.029).sub(neck));
  card.castShadow = true;
  pivot.add(card);
  return {
    mount,
    pivot,
    repaintFace: (img) => {
      const tex = cardTexture(info, img);
      faceMat.map?.dispose();
      faceMat.map = tex;
      faceMat.needsUpdate = true;
    },
  };
}
