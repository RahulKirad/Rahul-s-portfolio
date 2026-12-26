#!/usr/bin/env node
/**
 * Zero-dependency GLB inspector.
 * Usage: node scripts/inspect-glb.mjs [path/to/model.glb]
 * Defaults to public/models/rahul-character.glb
 */
import fs from "fs";
import path from "path";

const targetPath =
  process.argv[2] ||
  path.resolve(process.cwd(), "public/models/rahul-character.glb");

if (!fs.existsSync(targetPath)) {
  console.error(`GLB file not found: ${targetPath}`);
  process.exit(1);
}

const buffer = fs.readFileSync(targetPath);
const magic = buffer.toString("ascii", 0, 4);
if (magic !== "glTF") {
  console.error(`Not a valid GLB file (header="${magic}"): ${targetPath}`);
  process.exit(1);
}

const jsonChunkLength = buffer.readUInt32LE(12);
const jsonChunkType = buffer.readUInt32LE(16);
if (jsonChunkType !== 0x4e4f534a) {
  console.error("First GLB chunk is not JSON.");
  process.exit(1);
}

const gltf = JSON.parse(
  buffer.subarray(20, 20 + jsonChunkLength).toString("utf8")
);

const sizeMB = (buffer.length / (1024 * 1024)).toFixed(2);
const animations = (gltf.animations || []).map((a, i) => a.name || `clip_${i}`);
const skins = gltf.skins || [];
const jointIndices = new Set(skins.flatMap((s) => s.joints || []));
const boneNames = [...jointIndices].map(
  (idx) => gltf.nodes?.[idx]?.name || `node_${idx}`
);

const morphTargets = new Set();
for (const mesh of gltf.meshes || []) {
  const names = mesh.extras?.targetNames || [];
  for (const name of names) morphTargets.add(name);
}

console.log(`\nGLB Inspection: ${targetPath}`);
console.log(`File Size:      ${sizeMB} MB`);
console.log(`Extensions:     ${(gltf.extensionsUsed || []).join(", ") || "none"}`);
console.log(`Meshes:         ${(gltf.meshes || []).length}`);
console.log(`Animations (${animations.length}):`, animations);
console.log(`Bones (${boneNames.length}):`, boneNames.slice(0, 30));
if (boneNames.length > 30) {
  console.log(`  ... and ${boneNames.length - 30} more bones`);
}
console.log(`Morph Targets (${morphTargets.size}):`, [...morphTargets].slice(0, 30));
if (morphTargets.size > 30) {
  console.log(`  ... and ${morphTargets.size - 30} more morph targets`);
}
console.log("");
