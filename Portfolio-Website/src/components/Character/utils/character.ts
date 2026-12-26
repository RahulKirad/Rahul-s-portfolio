import * as THREE from "three";
import { DRACOLoader, GLTF, GLTFLoader } from "three-stdlib";
import { setCharTimeline, setAllTimeline } from "../../utils/GsapScroll";
import { decryptFile } from "./decrypt";
import { CharacterRig, inspectCharacterRig } from "./rigUtils";
import { createDeveloperWorkstation } from "./workstation";

export const CUSTOM_MODEL_PATH = "/models/rahul-character.glb";

export interface LoadedCharacterResult {
  gltf: GLTF;
  rig: CharacterRig;
  isCustomModel: boolean;
}

async function hasCustomCharacterModel(): Promise<boolean> {
  try {
    const res = await fetch(CUSTOM_MODEL_PATH, { method: "HEAD" });
    if (!res.ok) return false;
    const contentType = res.headers.get("content-type") || "";
    // Vite dev server returns text/html for missing public files
    if (contentType.includes("text/html")) return false;
    return true;
  } catch {
    return false;
  }
}

function normalizeCustomCharacter(character: THREE.Object3D) {
  const box = new THREE.Box3().setFromObject(character);
  const size = new THREE.Vector3();
  box.getSize(size);

  // Standard humanoid GLBs (Avaturn / Mixamo / Blender) are ~1.7-1.8m tall.
  // Scale to match the portfolio camera framing (~12 scene units tall).
  if (size.y > 0.1 && size.y < 4.5) {
    const targetHeight = 12.2;
    const scaleFactor = targetHeight / size.y;
    character.scale.setScalar(scaleFactor);
  }

  // Align feet to y = 0 and center horizontally
  const scaledBox = new THREE.Box3().setFromObject(character);
  const center = new THREE.Vector3();
  scaledBox.getCenter(center);
  character.position.x -= center.x;
  character.position.z -= center.z;
  character.position.y -= scaledBox.min.y;
}

const setCharacter = (
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera
) => {
  const loader = new GLTFLoader();
  const dracoLoader = new DRACOLoader();
  dracoLoader.setDecoderPath("/draco/");
  loader.setDRACOLoader(dracoLoader);

  const loadCharacter = () => {
    return new Promise<LoadedCharacterResult | null>(async (resolve, reject) => {
      try {
        const useCustom = await hasCustomCharacterModel();
        let modelUrl = CUSTOM_MODEL_PATH;

        if (!useCustom) {
          const encryptedBlob = await decryptFile(
            "/models/character.enc",
            "Character3D#@"
          );
          modelUrl = URL.createObjectURL(new Blob([encryptedBlob]));
        }

        loader.load(
          modelUrl,
          async (gltf) => {
            const character = gltf.scene;

            if (useCustom) {
              normalizeCustomCharacter(character);
            }

            await renderer.compileAsync(character, camera, scene);

            character.traverse((child: any) => {
              if (child.isMesh) {
                const mesh = child as THREE.Mesh;
                mesh.castShadow = true;
                mesh.receiveShadow = true;
                mesh.frustumCulled = true;
              }
            });

            // Attach developer workstation if custom GLB does not include its own monitor/screenlight
            let rig = inspectCharacterRig(character);
            if (useCustom && !rig.screenLight) {
              const workstation = createDeveloperWorkstation();
              character.add(workstation.group);
              rig = inspectCharacterRig(character);
            }

            // Preserve original model foot offset safely when those bones exist
            if (!useCustom) {
              if (rig.footR) rig.footR.position.y = 3.36;
              if (rig.footL) rig.footL.position.y = 3.36;
            }

            resolve({ gltf, rig, isCustomModel: useCustom });
            setCharTimeline(character, camera, rig);
            setAllTimeline();
            dracoLoader.dispose();
          },
          undefined,
          (error) => {
            console.error("Error loading GLTF model:", error);
            reject(error);
          }
        );
      } catch (err) {
        reject(err);
        console.error(err);
      }
    });
  };

  return { loadCharacter };
};

export default setCharacter;
