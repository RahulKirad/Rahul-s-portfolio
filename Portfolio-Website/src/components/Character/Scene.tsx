import { useEffect, useRef } from "react";
import * as THREE from "three";
import setCharacter from "./utils/character";
import setLighting from "./utils/lighting";
import handleResize from "./utils/resizeUtils";
import {
  handleMouseMove,
  handleTouchEnd,
  handleHeadRotation,
  handleTouchMove,
} from "./utils/mouseUtils";
import setAnimations from "./utils/animationUtils";

const Scene = () => {
  const canvasDiv = useRef<HTMLDivElement | null>(null);
  const hoverDivRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef(new THREE.Scene());

  useEffect(() => {
    if (canvasDiv.current) {
      let rect = canvasDiv.current.getBoundingClientRect();
      let container = { width: rect.width, height: rect.height };
      const aspect = container.width / container.height;
      const scene = sceneRef.current;

      const renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
      renderer.setSize(container.width, container.height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1;
      canvasDiv.current.appendChild(renderer.domElement);

      const camera = new THREE.PerspectiveCamera(14.5, aspect, 0.1, 1000);
      camera.position.z = 10;
      camera.position.set(0, 13.1, 24.7);
      camera.zoom = 1.1;
      camera.updateProjectionMatrix();

      let headBone: THREE.Object3D | null = null;
      let leftEyeBone: THREE.Object3D | null = null;
      let rightEyeBone: THREE.Object3D | null = null;
      let screenLight: THREE.Mesh | null = null;
      let mixer: THREE.AnimationMixer | null = null;
      let updateProcedural: ((elapsedTime: number) => void) | null = null;
      let resizeListener: (() => void) | null = null;

      const clock = new THREE.Clock();

      const light = setLighting(scene);
      const { loadCharacter } = setCharacter(renderer, scene, camera);

      loadCharacter().then((result) => {
        if (result) {
          const { gltf, rig } = result;
          const animations = setAnimations(gltf, rig);
          hoverDivRef.current && animations.hover(gltf, hoverDivRef.current);
          mixer = animations.mixer;
          updateProcedural = animations.updateProcedural;
          let loadedCharacter = gltf.scene;
          scene.add(loadedCharacter);
          headBone = rig.headBone;
          leftEyeBone = rig.leftEyeBone;
          rightEyeBone = rig.rightEyeBone;
          screenLight = rig.screenLight;
          light.turnOnLights();
          animations.startIntro();
          resizeListener = () =>
            handleResize(renderer, camera, canvasDiv, loadedCharacter);
          window.addEventListener("resize", resizeListener);
        }
      });

      let mouse = { x: 0, y: 0 },
        interpolation = { x: 0.1, y: 0.2 };

      const onMouseMove = (event: MouseEvent) => {
        handleMouseMove(event, (x, y) => (mouse = { x, y }));
      };
      let debounce: number | undefined;
      const onTouchStart = (event: TouchEvent) => {
        const element = event.target as HTMLElement;
        debounce = setTimeout(() => {
          element?.addEventListener("touchmove", (e: TouchEvent) =>
            handleTouchMove(e, (x, y) => (mouse = { x, y }))
          );
        }, 200);
      };

      const onTouchEnd = () => {
        handleTouchEnd((x, y, interpolationX, interpolationY) => {
          mouse = { x, y };
          interpolation = { x: interpolationX, y: interpolationY };
        });
      };

      document.addEventListener("mousemove", onMouseMove, { passive: true });
      const landingDiv = document.getElementById("landingDiv");
      if (landingDiv) {
        landingDiv.addEventListener("touchstart", onTouchStart, {
          passive: true,
        });
        landingDiv.addEventListener("touchend", onTouchEnd, { passive: true });
      }

      let rafId = 0;
      const animate = () => {
        rafId = requestAnimationFrame(animate);
        if (document.hidden) return;

        if (headBone) {
          handleHeadRotation(
            headBone,
            mouse.x,
            mouse.y,
            interpolation.x,
            interpolation.y,
            THREE.MathUtils.lerp
          );
        }
        if (leftEyeBone && rightEyeBone && window.scrollY < 200) {
          const eyeYaw = mouse.x * 0.18;
          const eyePitch = -mouse.y * 0.12;
          leftEyeBone.rotation.y = THREE.MathUtils.lerp(
            leftEyeBone.rotation.y,
            eyeYaw,
            0.15
          );
          rightEyeBone.rotation.y = THREE.MathUtils.lerp(
            rightEyeBone.rotation.y,
            eyeYaw,
            0.15
          );
          leftEyeBone.rotation.x = THREE.MathUtils.lerp(
            leftEyeBone.rotation.x,
            eyePitch,
            0.15
          );
          rightEyeBone.rotation.x = THREE.MathUtils.lerp(
            rightEyeBone.rotation.x,
            eyePitch,
            0.15
          );
        }
        if (screenLight) {
          light.setPointLight(screenLight);
        }
        const delta = clock.getDelta();
        if (mixer) {
          mixer.update(delta);
        }
        if (updateProcedural) {
          updateProcedural(clock.elapsedTime);
        }
        renderer.render(scene, camera);
      };
      animate();
      return () => {
        cancelAnimationFrame(rafId);
        clearTimeout(debounce);
        scene.clear();
        renderer.dispose();
        if (resizeListener) {
          window.removeEventListener("resize", resizeListener);
        }
        if (canvasDiv.current && renderer.domElement.parentNode === canvasDiv.current) {
          canvasDiv.current.removeChild(renderer.domElement);
        }
        document.removeEventListener("mousemove", onMouseMove);
        if (landingDiv) {
          landingDiv.removeEventListener("touchstart", onTouchStart);
          landingDiv.removeEventListener("touchend", onTouchEnd);
        }
      };
    }
  }, []);

  return (
    <>
      <div className="character-container">
        <div className="character-model" ref={canvasDiv}>
          <div className="character-rim"></div>
          <div className="character-hover" ref={hoverDivRef}></div>
        </div>
      </div>
    </>
  );
};

export default Scene;
