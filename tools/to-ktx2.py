"""Rewrites the pictures inside .glb files as KTX2; everything else is copied unchanged.
Needs Pillow and KTX-Software's `toktx` on PATH.  Usage: python3 tools/to-ktx2.py public/models/{people,luxury,boats}/*.glb"""
import io, json, os, struct, subprocess, sys, tempfile
from multiprocessing import Pool
from PIL import Image

def encode(data, colour, tmp, name):
    im = Image.open(io.BytesIO(data)); im.load()
    im = im.convert("RGBA" if "A" in im.getbands() or "transparency" in im.info else "RGB")
    size = tuple(max(4, round(v / 4) * 4) for v in im.size)   # block formats need multiples of 4
    if size != im.size: im = im.resize(size, Image.LANCZOS)
    src, out = f"{tmp}/{name}.png", f"{tmp}/{name}.ktx2"
    im.save(src)
    # Colour: small files. Normal and roughness maps: the finer format.
    how = ["--encode", "etc1s", "--qlevel", "255"] if colour else ["--encode", "uastc", "--uastc_quality", "2", "--uastc_rdo_l", "1", "--zcmp", "18"]
    subprocess.run(["toktx", "--t2", "--genmipmap", "--assign_oetf", "srgb" if colour else "linear", *how, out, src], check=True, capture_output=True)
    return open(out, "rb").read()

def convert(path):
    raw = open(path, "rb").read()
    n = struct.unpack("<I", raw[12:16])[0]
    j = json.loads(raw[20:20 + n]); blob = raw[28 + n:]
    if not j.get("images") or "KHR_texture_basisu" in j.get("extensionsUsed", []): return f"{path}: skipped"
    colour = set()
    def find(o):                                   # which textures hold colour
        if isinstance(o, dict):
            for k, v in o.items():
                if k in ("baseColorTexture", "emissiveTexture", "diffuseTexture", "specularColorTexture", "sheenColorTexture"): colour.add(v["index"])
                find(v)
        elif isinstance(o, list):
            for v in o: find(v)
    find(j.get("materials", []))
    source = lambda t: t.get("source", t.get("extensions", {}).get("EXT_texture_webp", {}).get("source"))
    colour_images = {source(j["textures"][i]) for i in colour}
    new = {}
    with tempfile.TemporaryDirectory() as tmp:
        for i, im in enumerate(j["images"]):
            v = j["bufferViews"][im["bufferView"]]; start = v.get("byteOffset", 0)
            new[im["bufferView"]] = encode(blob[start:start + v["byteLength"]], i in colour_images, tmp, str(i))
            im["mimeType"] = "image/ktx2"
    out = bytearray()
    for index, view in enumerate(j["bufferViews"]):
        # a meshopt view keeps its real bytes in the extension; the view itself points at a fallback buffer
        spot = view.get("extensions", {}).get("EXT_meshopt_compression", view)
        if spot.get("buffer", 0) != 0: continue
        start = spot.get("byteOffset", 0)
        data = new.get(index, blob[start:start + spot["byteLength"]])
        out += b"\0" * (-len(out) % 8)
        spot["byteOffset"], spot["byteLength"] = len(out), len(data)
        out += data
    for t in j["textures"]:
        s = source(t); t.pop("source", None)
        ext = t.setdefault("extensions", {}); ext.pop("EXT_texture_webp", None); ext["KHR_texture_basisu"] = {"source": s}
    for key, required in (("extensionsUsed", False), ("extensionsRequired", True)):
        names = [e for e in j.get(key, []) if e != "EXT_texture_webp"]
        j[key] = names + ["KHR_texture_basisu"]
    out += b"\0" * (-len(out) % 4)
    j["buffers"][0]["byteLength"] = len(out)
    head = json.dumps(j, separators=(",", ":")).encode(); head += b" " * (-len(head) % 4)
    glb = struct.pack("<III", 0x46546C67, 2, 28 + len(head) + len(out)) + struct.pack("<II", len(head), 0x4E4F534A) + head + struct.pack("<II", len(out), 0x004E4942) + out
    open(path, "wb").write(glb)
    return f"{path}: {len(raw)//1000} -> {len(glb)//1000} KB"

if __name__ == "__main__":
    with Pool() as pool:
        for line in pool.imap_unordered(convert, sys.argv[1:]): print(line, flush=True)
