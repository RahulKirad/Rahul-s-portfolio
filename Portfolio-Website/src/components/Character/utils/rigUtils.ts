import * as THREE from "three";

export interface CharacterRig {
  headBone: THREE.Object3D | null;
  neckBone: THREE.Object3D | null;
  spineBone: THREE.Object3D | null;
  leftEyeBone: THREE.Object3D | null;
  rightEyeBone: THREE.Object3D | null;
  footL: THREE.Object3D | null;
  footR: THREE.Object3D | null;
  screenLight: THREE.Mesh | null;
  monitor: THREE.Mesh | null;
  morphMeshes: THREE.Mesh[];
  boneNames: string[];
}

const HEAD_NAMES = [
  "spine006",
  "Head",
  "mixamorigHead",
  "mixamorig:Head",
  "CC_Base_Head",
  "head",
  "Bip01_Head",
];

const NECK_NAMES = [
  "spine005",
  "Neck",
  "mixamorigNeck",
  "mixamorig:Neck",
  "CC_Base_NeckTwist01",
  "neck",
  "Bip01_Neck",
];

const SPINE_NAMES = [
  "Spine2",
  "mixamorigSpine2",
  "mixamorig:Spine2",
  "Spine1",
  "mixamorigSpine1",
  "spine003",
  "spine002",
  "CC_Base_Spine02",
  "Chest",
  "chest",
];

const LEFT_EYE_NAMES = [
  "LeftEye",
  "mixamorigLeftEye",
  "Eye_L",
  "eye_L",
  "CC_Base_L_Eye",
];

const RIGHT_EYE_NAMES = [
  "RightEye",
  "mixamorigRightEye",
  "Eye_R",
  "eye_R",
  "CC_Base_R_Eye",
];

function findByCandidateNames(
  root: THREE.Object3D,
  candidates: string[]
): THREE.Object3D | null {
  for (const name of candidates) {
    const exact = root.getObjectByName(name);
    if (exact) return exact;
  }

  let fuzzyMatch: THREE.Object3D | null = null;
  const lowerCandidates = candidates.map((c) => c.toLowerCase());
  root.traverse((obj) => {
    if (fuzzyMatch) return;
    const lower = obj.name.toLowerCase();
    if (lowerCandidates.some((c) => lower === c || lower.endsWith(c))) {
      fuzzyMatch = obj;
    }
  });
  return fuzzyMatch;
}

export function inspectCharacterRig(root: THREE.Object3D): CharacterRig {
  const morphMeshes: THREE.Mesh[] = [];
  const boneNames: string[] = [];
  let screenLight: THREE.Mesh | null = null;
  let monitor: THREE.Mesh | null = null;

  root.traverse((child) => {
    if ((child as THREE.Bone).isBone) {
      boneNames.push(child.name);
    }

    if ((child as THREE.Mesh).isMesh) {
      const mesh = child as THREE.Mesh;
      if (mesh.morphTargetDictionary && mesh.morphTargetInfluences) {
        morphMeshes.push(mesh);
      }
      if (mesh.name === "screenlight") {
        screenLight = mesh;
      }
      const mat = mesh.material as THREE.MeshStandardMaterial | undefined;
      if (
        mesh.name === "WorkstationMonitorScreen" ||
        mat?.name === "Material.027"
      ) {
        monitor = mesh;
      }
    }
  });

  return {
    headBone: findByCandidateNames(root, HEAD_NAMES),
    neckBone: findByCandidateNames(root, NECK_NAMES),
    spineBone: findByCandidateNames(root, SPINE_NAMES),
    leftEyeBone: findByCandidateNames(root, LEFT_EYE_NAMES),
    rightEyeBone: findByCandidateNames(root, RIGHT_EYE_NAMES),
    footL: root.getObjectByName("footL") || null,
    footR: root.getObjectByName("footR") || null,
    screenLight,
    monitor,
    morphMeshes,
    boneNames,
  };
}

export function setMorphTargetWeight(
  morphMeshes: THREE.Mesh[],
  targetNames: string[],
  weight: number
) {
  for (const mesh of morphMeshes) {
    const dict = mesh.morphTargetDictionary;
    const influences = mesh.morphTargetInfluences;
    if (!dict || !influences) continue;
    for (const name of targetNames) {
      if (name in dict) {
        influences[dict[name]] = weight;
      }
    }
  }
}
