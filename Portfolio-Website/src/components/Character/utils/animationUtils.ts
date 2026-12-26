import * as THREE from "three";
import { GLTF } from "three-stdlib";
import { eyebrowBoneNames, typingBoneNames } from "../../../data/boneData";
import { CharacterRig, setMorphTargetWeight } from "./rigUtils";

const BLINK_MORPH_TARGETS = [
  "eyeBlinkLeft",
  "eyeBlinkRight",
  "EyeBlinkLeft",
  "EyeBlinkRight",
  "eyesClosed",
  "blink",
  "Blink",
];

const BROW_UP_MORPH_TARGETS = [
  "browInnerUp",
  "browOuterUpLeft",
  "browOuterUpRight",
  "mouthSmileLeft",
  "mouthSmileRight",
];

function findClipByKeywords(
  clips: THREE.AnimationClip[],
  keywords: string[]
): THREE.AnimationClip | undefined {
  for (const kw of keywords) {
    const exact = clips.find((c) => c.name.toLowerCase() === kw.toLowerCase());
    if (exact) return exact;
  }
  for (const kw of keywords) {
    const partial = clips.find((c) =>
      c.name.toLowerCase().includes(kw.toLowerCase())
    );
    if (partial) return partial;
  }
  return undefined;
}

const setAnimations = (gltf: GLTF, rig?: CharacterRig) => {
  const character = gltf.scene;
  const mixer = new THREE.AnimationMixer(character);
  const clips = gltf.animations || [];

  const spineBaseRotX = rig?.spineBone ? rig.spineBone.rotation.x : 0;
  let nextBlinkTime = 2.0 + Math.random() * 2.5;
  let blinkStartTime = -1;
  let hoverMorphTarget = 0;
  let hoverMorphCurrent = 0;

  if (clips.length > 0) {
    const introClip = findClipByKeywords(clips, ["introAnimation", "intro"]);
    if (introClip) {
      const introAction = mixer.clipAction(introClip);
      introAction.setLoop(THREE.LoopOnce, 1);
      introAction.clampWhenFinished = true;
      introAction.play();
    }

    const clipNames = ["key1", "key2", "key5", "key6"];
    clipNames.forEach((name) => {
      const clip = THREE.AnimationClip.findByName(clips, name);
      if (clip) {
        const action = mixer.clipAction(clip);
        action.play();
        action.timeScale = 1.2;
      }
    });

    const typingClip = findClipByKeywords(clips, ["typing", "type", "sit"]);
    if (typingClip) {
      const filtered = createBoneAction(
        gltf,
        mixer,
        typingClip.name,
        typingBoneNames
      );
      if (filtered && filtered.getClip().tracks.length > 0) {
        filtered.enabled = true;
        filtered.play();
        filtered.timeScale = 1.2;
      } else {
        const fullTyping = mixer.clipAction(typingClip);
        fullTyping.enabled = true;
        fullTyping.play();
      }
    } else {
      // Fallback: play idle animation if present on a custom GLB
      const idleClip = findClipByKeywords(clips, ["idle", "breathing", "stand"]);
      if (idleClip) {
        mixer.clipAction(idleClip).play();
      }
    }
  }

  function startIntro() {
    const introClip = findClipByKeywords(clips, ["introAnimation", "intro"]);
    if (introClip) {
      const introAction = mixer.clipAction(introClip);
      introAction.clampWhenFinished = true;
      introAction.reset().play();
    }
    setTimeout(() => {
      const blink = findClipByKeywords(clips, ["Blink", "blink"]);
      if (blink) {
        mixer.clipAction(blink).play().fadeIn(0.5);
      }
    }, 2500);
  }

  function hover(gltfArg: GLTF, hoverDiv: HTMLDivElement) {
    const eyeBrowUpAction = createBoneAction(
      gltfArg,
      mixer,
      "browup",
      eyebrowBoneNames
    );
    let isHovering = false;
    if (eyeBrowUpAction) {
      eyeBrowUpAction.setLoop(THREE.LoopOnce, 1);
      eyeBrowUpAction.clampWhenFinished = true;
      eyeBrowUpAction.enabled = true;
    }

    const onHoverFace = () => {
      if (!isHovering) {
        isHovering = true;
        hoverMorphTarget = 0.55;
        if (eyeBrowUpAction) {
          eyeBrowUpAction.reset();
          eyeBrowUpAction.enabled = true;
          eyeBrowUpAction.setEffectiveWeight(4);
          eyeBrowUpAction.fadeIn(0.5).play();
        }
      }
    };
    const onLeaveFace = () => {
      if (isHovering) {
        isHovering = false;
        hoverMorphTarget = 0;
        if (eyeBrowUpAction) {
          eyeBrowUpAction.fadeOut(0.6);
        }
      }
    };

    if (!hoverDiv) return;
    hoverDiv.addEventListener("mouseenter", onHoverFace);
    hoverDiv.addEventListener("mouseleave", onLeaveFace);
    return () => {
      hoverDiv.removeEventListener("mouseenter", onHoverFace);
      hoverDiv.removeEventListener("mouseleave", onLeaveFace);
    };
  }

  /**
   * Drives subtle procedural breathing and natural morph-target blinking
   * so custom rigged GLBs (Avaturn, Ready Player Me, CC4, etc.) stay alive
   * even without embedded Blink/Breathing clips.
   */
  function updateProcedural(elapsedTime: number) {
    if (rig?.spineBone && clips.length === 0) {
      rig.spineBone.rotation.x =
        spineBaseRotX + Math.sin(elapsedTime * 1.6) * 0.018;
    }

    if (rig && rig.morphMeshes.length > 0) {
      // Natural randomized blinking
      if (elapsedTime >= nextBlinkTime && blinkStartTime < 0) {
        blinkStartTime = elapsedTime;
      }
      if (blinkStartTime >= 0) {
        const blinkDuration = 0.16;
        const progress = (elapsedTime - blinkStartTime) / blinkDuration;
        if (progress >= 1) {
          setMorphTargetWeight(rig.morphMeshes, BLINK_MORPH_TARGETS, 0);
          blinkStartTime = -1;
          nextBlinkTime = elapsedTime + 2.4 + Math.random() * 3.2;
        } else {
          const weight = Math.sin(progress * Math.PI);
          setMorphTargetWeight(rig.morphMeshes, BLINK_MORPH_TARGETS, weight);
        }
      }

      // Smooth hover facial reaction via morph targets
      hoverMorphCurrent = THREE.MathUtils.lerp(
        hoverMorphCurrent,
        hoverMorphTarget,
        0.1
      );
      if (Math.abs(hoverMorphCurrent) > 0.001) {
        setMorphTargetWeight(
          rig.morphMeshes,
          BROW_UP_MORPH_TARGETS,
          hoverMorphCurrent
        );
      }
    }
  }

  return { mixer, startIntro, hover, updateProcedural };
};

const createBoneAction = (
  gltf: GLTF,
  mixer: THREE.AnimationMixer,
  clip: string,
  boneNames: string[]
): THREE.AnimationAction | null => {
  const animationClip = THREE.AnimationClip.findByName(gltf.animations, clip);
  if (!animationClip) {
    return null;
  }

  const filteredClip = filterAnimationTracks(animationClip, boneNames);
  if (filteredClip.tracks.length === 0) {
    return null;
  }

  return mixer.clipAction(filteredClip);
};

const filterAnimationTracks = (
  clip: THREE.AnimationClip,
  boneNames: string[]
): THREE.AnimationClip => {
  const filteredTracks = clip.tracks.filter((track) =>
    boneNames.some((boneName) => track.name.includes(boneName))
  );

  return new THREE.AnimationClip(
    clip.name + "_filtered",
    clip.duration,
    filteredTracks
  );
};

export default setAnimations;
