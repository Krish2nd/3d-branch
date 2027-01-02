import * as THREE from "three";

/** Phones and small computers, where a page that uses much memory is closed in the background. */
export const LEAN: boolean =
  typeof window !== "undefined" && typeof navigator !== "undefined" &&
  (("deviceMemory" in navigator && Number((navigator as Navigator & { deviceMemory?: number }).deviceMemory) <= 4) ||
    (navigator.maxTouchPoints > 0 && window.matchMedia?.("(pointer: coarse)").matches));

const texturesOf = (root: THREE.Object3D): Set<THREE.Texture> => {
  const out = new Set<THREE.Texture>();
  root.traverse((o) => {
    const mat = (o as THREE.Mesh).material;
    for (const m of Array.isArray(mat) ? mat : mat ? [mat] : [])
      for (const v of Object.values(m)) if (v instanceof THREE.Texture && !v.isRenderTargetTexture) out.add(v);
  });
  return out;
};

/** Makes the pictures on a model no larger than `most` pixels. Must run before it is first drawn. */
export async function shrink(root: THREE.Object3D, most: number, data = most / 2): Promise<void> {
  const done = new Map<THREE.Source, Promise<void>>();
  const colour = new Set<THREE.Source>();
  const textures = texturesOf(root);
  for (const t of textures) if (t.colorSpace === THREE.SRGBColorSpace) colour.add(t.source);
  for (const t of textures) {
    // A compressed picture carries its smaller copies: drop the ones too large.
    const packed = t as THREE.CompressedTexture;
    if (packed.isCompressedTexture) {
      const levels = packed.mipmaps as { width: number; height: number }[];
      if (levels.length) {
        const limit = colour.has(t.source) ? most : data;
        while (levels.length > 1 && Math.max(levels[0].width, levels[0].height) > limit) levels.shift();
        packed.image = { width: levels[0].width, height: levels[0].height };
        packed.needsUpdate = true;
      }
      continue;
    }
    // KTX2 transcoded to plain RGBA on GPUs without compressed formats arrives
    // as a data texture with the same embedded smaller copies.
    const dataTex = t as THREE.DataTexture;
    if (dataTex.isDataTexture && Array.isArray(dataTex.mipmaps) && dataTex.mipmaps.length) {
      const levels = dataTex.mipmaps as { data: Uint8Array; width: number; height: number }[];
      const limit = colour.has(t.source) ? most : data;
      while (levels.length > 1 && Math.max(levels[0].width, levels[0].height) > limit) levels.shift();
      dataTex.image = levels[0];
      dataTex.needsUpdate = true;
      continue;
    }
    const img = t.source.data as (ImageBitmap | HTMLImageElement) | null;
    const limit = colour.has(t.source) ? most : data;
    if (!img || !("width" in img) || Math.max(img.width, img.height) <= limit || done.has(t.source)) continue;
    const k = limit / Math.max(img.width, img.height);
    done.set(
      t.source,
      createImageBitmap(img, {
        resizeWidth: Math.max(1, Math.round(img.width * k)),
        resizeHeight: Math.max(1, Math.round(img.height * k)),
        resizeQuality: "high",
        premultiplyAlpha: "none",
        colorSpaceConversion: "none",
      }).then(
        (small) => {
          t.source.data = small;
          t.source.needsUpdate = true;
          if ("close" in img) img.close();
        },
        () => undefined // an older browser keeps the full size
      )
    );
  }
  await Promise.all(done.values());
  for (const t of textures) if (done.has(t.source)) t.needsUpdate = true;
}

/**
 * Gives model textures the most anisotropic filtering the device allows.
 * At grazing angles (roof panels, hull sides) unfiltered textures crawl and
 * shimmer as the car moves — read as trembling — especially with MSAA off.
 */
export function crispTextures(root: THREE.Object3D, most = 8): void {
  for (const t of texturesOf(root)) {
    t.anisotropy = most;
    t.needsUpdate = true;
  }
}

/** Something whose shadow can fall in the sun's map, with the reach to test against its frustum. */
export interface ShadowMover {
  o: THREE.Object3D;
  /** Metres around its origin that may cast. Generous on purpose: doubt refreshes. */
  r: number;
}

/**
 * Freezes the local matrix of everything that never moves again, so the
 * renderer stops recomposing it sixty times a second. Objects in `dynamic`
 * keep updating (door pivots, car roots, lift cars…), lights and cameras are
 * never frozen, `skip` subtrees are left to their owner's own pass, and bone
 * hierarchies are never entered: a skinned figure must keep every matrix free.
 * A frozen child of a moving parent is fine — its world matrix still follows.
 */
export function freezeStatic(root: THREE.Object3D, dynamic: Set<THREE.Object3D>, skip?: Set<THREE.Object3D>): void {
  const walk = (o: THREE.Object3D): void => {
    if (skip?.has(o)) return;
    const bone = (o as THREE.Bone).isBone;
    if (!bone && !dynamic.has(o) && !(o as THREE.Light).isLight && !(o as THREE.Camera).isCamera) {
      o.matrixAutoUpdate = false;
      o.updateMatrix();
    }
    if (bone) return; // the bones below are posed every frame by their mixer
    for (const c of o.children) walk(c);
  };
  walk(root);
}

/** Gives back graphics memory while nobody is looking. Three uploads it again on the next frame. */
export function releaseGpu(root: THREE.Object3D, lights: THREE.DirectionalLight[]): void {
  for (const t of texturesOf(root)) t.dispose();
  for (const l of lights) {
    l.shadow.map?.dispose();
    l.shadow.map = null;
  }
}
