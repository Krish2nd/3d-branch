import type * as THREE from "three";
import { KTX2Loader } from "three/addons/loaders/KTX2Loader.js";

/** Reads KTX2 pictures, which stay compressed in graphics memory. One for the whole app. */
export const ktx2 = new KTX2Loader();

/**
 * True when this GPU can keep KTX2 textures compressed (ASTC / ETC / BPTC /
 * BC / PVRTC). Where it cannot, the transcoder falls back to plain RGBA, so
 * the bigger phone texture caps are only safe when this is true.
 */
export let ktx2GpuCompressed = false;

/** Must run before the first model loads. */
export function initKtx(renderer: THREE.WebGLRenderer): void {
  const ext = renderer.extensions;
  ktx2GpuCompressed = !!(
    ext.has("WEBGL_compressed_texture_astc") ||
    ext.has("WEBGL_compressed_texture_etc") ||
    ext.has("WEBGL_compressed_texture_etc1") ||
    ext.has("EXT_texture_compression_bptc") ||
    ext.has("WEBGL_compressed_texture_s3tc") ||
    ext.has("WEBGL_compressed_texture_pvrtc") ||
    ext.has("WEBKIT_WEBGL_compressed_texture_pvrtc")
  );
  ktx2.setTranscoderPath(new URL("basis/", document.baseURI).href).detectSupport(renderer);
}
