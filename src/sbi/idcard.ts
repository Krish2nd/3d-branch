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
function cardTexture(info: IdCardInfo): THREE.CanvasTexture {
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

/** The printed strap: SBI blue with the white wordmark repeating down it. */
function strapTexture(): THREE.CanvasTexture {
  const W = 96, H = 256;
  const cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const ctx = cv.getContext("2d")!;
  const grad = ctx.createLinearGradient(0, 0, W, 0);
  grad.addColorStop(0, "#0a4c97");
  grad.addColorStop(0.5, "#1265bd");
  grad.addColorStop(1, "#0a4c97");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "rgba(194,24,91,0.5)";
  ctx.fillRect(0, 30, W, 26);
  ctx.fillRect(0, 158, W, 26);
  ctx.textAlign = "center";
  for (const y of [22, 150]) {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(30, y + 78, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#0a4c97";
    ctx.beginPath(); ctx.arc(30, y + 74, 3.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(28.2, y + 74, 3.6, 9);
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 26px Arial, sans-serif";
    ctx.fillText("SBI", 62, y + 88);
  }
  ctx.fillStyle = "rgba(255,255,255,0.5)";
  ctx.font = "9px Arial, sans-serif";
  ctx.fillText("Digital First · Customer First", W / 2, 132);
  ctx.fillText("Digital First · Customer First", W / 2, 260 - 14);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 1.25);
  tex.anisotropy = 4;
  return tex;
}

let strapMat: THREE.MeshStandardMaterial | null = null;
const strapMaterial = (): THREE.MeshStandardMaterial => {
  if (!strapMat) strapMat = new THREE.MeshStandardMaterial({ map: strapTexture(), roughness: 0.85, metalness: 0 });
  return strapMat;
};
const metalMat = new THREE.MeshStandardMaterial({ color: 0xb9c1c9, roughness: 0.35, metalness: 0.85 });
const holderSideMat = new THREE.MeshStandardMaterial({ color: 0x0d4f96, roughness: 0.55, metalness: 0 });
const holderBackMat = new THREE.MeshStandardMaterial({ color: 0xcfdfef, roughness: 0.7, metalness: 0 });
const cardGeo = new THREE.BoxGeometry(0.078, 0.118, 0.0045);
const ringGeo = new THREE.TorusGeometry(0.01, 0.0022, 8, 20);

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** A flat strap segment between two points of the mount space. */
function strapBetween(a: THREE.Vector3, b: THREE.Vector3, origin: THREE.Vector3): THREE.Mesh {
  const dir = b.clone().sub(a);
  const len = dir.length();
  const m = new THREE.Mesh(new THREE.BoxGeometry(0.02, len, 0.0022), strapMaterial());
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
 * The lanyard and card in mount space: origin at the card's top centre, +z out
 * of the chest. The pivot is at the neck loop; hanging the mount from the
 * chest bone puts the strap ends at the sides of the neck and the card flat
 * on the chest, swinging a few degrees about the pivot as the wearer moves.
 */
export function buildIdCard(info: IdCardInfo): { mount: THREE.Group; pivot: THREE.Group } {
  const mount = new THREE.Group();
  mount.name = "idcard";
  const pivot = new THREE.Group();
  const neck = V(0, 0.135, -0.12);
  pivot.position.copy(neck);
  mount.add(pivot);

  const topL = V(-0.065, 0.135, -0.12), topR = V(0.065, 0.135, -0.12);
  const botL = V(-0.016, -0.05, 0.002), botR = V(0.016, -0.05, 0.002);
  const back = V(0, 0.15, -0.18);
  pivot.add(
    strapBetween(topL, botL, neck),
    strapBetween(topR, botR, neck),
    strapBetween(topL, back, neck),
    strapBetween(topR, back, neck)
  );

  const ring = new THREE.Mesh(ringGeo, metalMat);
  ring.position.copy(V(0, -0.062, 0.004).sub(neck));
  ring.castShadow = true;
  pivot.add(ring);

  const face = new THREE.MeshStandardMaterial({ map: cardTexture(info), roughness: 0.55, metalness: 0, transparent: true, alphaTest: 0.4 });
  const card = new THREE.Mesh(cardGeo, [holderSideMat, holderSideMat, holderSideMat, holderSideMat, face, holderBackMat]);
  card.position.copy(V(0, -0.124, 0.003).sub(neck));
  card.castShadow = true;
  pivot.add(card);
  return { mount, pivot };
}
