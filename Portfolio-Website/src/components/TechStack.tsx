import * as THREE from "three";
import { useRef, useMemo, useState, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment } from "@react-three/drei";
import {
  BallCollider,
  Physics,
  RigidBody,
  RapierRigidBody,
} from "@react-three/rapier";
import "./styles/TechStack.css";

const textureLoader = new THREE.TextureLoader();
const imageUrls = [
  "/images/react2.webp",
  "/images/node2.webp",
  "/images/express.webp",
  "/images/mongo.webp",
  "/images/mysql.webp",
  "/images/typescript.webp",
  "/images/javascript.webp",
];
const textures = imageUrls.map((url) => textureLoader.load(url));

const sphereGeometry = new THREE.SphereGeometry(1, 22, 22);
const identityQuat = new THREE.Quaternion();

const COLS = 5;
const ROWS = 4;
const SPACING_X = 2.65;
const SPACING_Y = 2.25;

const spheres = [...Array(COLS * ROWS)].map((_, i) => {
  const col = i % COLS;
  const row = Math.floor(i / COLS);
  const gridX = (col - (COLS - 1) / 2) * SPACING_X;
  const gridY = ((ROWS - 1) / 2 - row) * SPACING_Y - 0.8;

  return {
    scale: [0.78, 0.95, 0.85, 0.95, 0.88][i % 5],
    materialIndex: i % imageUrls.length,
    position: [
      THREE.MathUtils.randFloatSpread(18),
      THREE.MathUtils.randFloatSpread(18) - 20,
      THREE.MathUtils.randFloatSpread(14) - 8,
    ] as [number, number, number],
    gridPosition: [gridX, gridY, 0] as [number, number, number],
  };
});

type SphereProps = {
  scale: number;
  position: [number, number, number];
  gridPosition: [number, number, number];
  material: THREE.MeshStandardMaterial;
  isActive: boolean;
  isSettled: boolean;
  onBubblePointerOver: () => void;
  onBubblePointerOut: () => void;
};

function SphereGeo({
  scale,
  position,
  gridPosition,
  material,
  isActive,
  isSettled,
  onBubblePointerOver,
  onBubblePointerOut,
}: SphereProps) {
  const api = useRef<RapierRigidBody | null>(null);
  const vec = useMemo(() => new THREE.Vector3(), []);
  const targetVec = useMemo(
    () => new THREE.Vector3(gridPosition[0], gridPosition[1], gridPosition[2]),
    [gridPosition]
  );
  const forceVec = useMemo(() => new THREE.Vector3(), []);

  useFrame((_state, delta) => {
    if (!isActive || !api.current) return;

    if (isSettled) {
      const t = api.current.translation();
      vec.set(t.x, t.y, t.z);
      vec.lerp(targetVec, Math.min(1, delta * 6.5));
      api.current.setNextKinematicTranslation(vec);
      api.current.setNextKinematicRotation(identityQuat);
      return;
    }

    const clampedDelta = Math.min(0.05, delta);
    const t = api.current.translation();
    vec.set(t.x, t.y, t.z).normalize();
    forceVec.set(
      -50 * clampedDelta * scale,
      -150 * clampedDelta * scale,
      -50 * clampedDelta * scale
    );
    vec.multiply(forceVec);
    api.current.applyImpulse(vec, true);
  });

  return (
    <RigidBody
      type={isSettled ? "kinematicPosition" : "dynamic"}
      linearDamping={0.75}
      angularDamping={0.15}
      friction={0.2}
      position={position}
      ref={api}
      colliders={false}
    >
      <BallCollider args={[scale]} />
      <mesh
        scale={isSettled ? 0.92 : scale}
        geometry={sphereGeometry}
        material={material}
        rotation={isSettled ? [0, -Math.PI / 2, 0] : [0.3, 1, 1]}
        onPointerOver={(e) => {
          e.stopPropagation();
          onBubblePointerOver();
        }}
        onPointerOut={() => {
          onBubblePointerOut();
        }}
      />
    </RigidBody>
  );
}

type PointerProps = {
  isActive: boolean;
  isSettled: boolean;
};

function Pointer({ isActive, isSettled }: PointerProps) {
  const ref = useRef<RapierRigidBody>(null);
  const vec = useMemo(() => new THREE.Vector3(), []);
  const target = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ pointer, viewport }) => {
    if (!isActive || isSettled || !ref.current) return;
    target.set(
      (pointer.x * viewport.width) / 2,
      (pointer.y * viewport.height) / 2,
      0
    );
    vec.lerp(target, 0.2);
    ref.current.setNextKinematicTranslation(vec);
  });

  return (
    <RigidBody
      position={[100, 100, 100]}
      type="kinematicPosition"
      colliders={false}
      ref={ref}
    >
      <BallCollider args={[2]} />
    </RigidBody>
  );
}

interface TechStackProps {
  embedded?: boolean;
  onBubbleClick?: () => void;
}

const TechStack = ({ embedded = false, onBubbleClick }: TechStackProps) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const hoveredCountRef = useRef(0);
  const [isInView, setIsInView] = useState(false);
  const [isSettled, setIsSettled] = useState(false);
  const [isBubbleHovered, setIsBubbleHovered] = useState(false);

  const handleBubblePointerOver = () => {
    hoveredCountRef.current += 1;
    setIsBubbleHovered(true);
  };

  const handleBubblePointerOut = () => {
    hoveredCountRef.current = Math.max(0, hoveredCountRef.current - 1);
    if (hoveredCountRef.current === 0) {
      setIsBubbleHovered(false);
    }
  };

  const handleCanvasMouseLeave = () => {
    hoveredCountRef.current = 0;
    setIsBubbleHovered(false);
  };

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { rootMargin: "150px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const materials = useMemo(() => {
    return textures.map(
      (texture) =>
        new THREE.MeshStandardMaterial({
          map: texture,
          emissive: "#ffffff",
          emissiveMap: texture,
          emissiveIntensity: 0.28,
          metalness: 0.4,
          roughness: 0.5,
        })
    );
  }, []);

  useEffect(() => {
    return () => {
      materials.forEach((m) => m.dispose());
    };
  }, [materials]);

  const handleCanvasClick = () => {
    if (onBubbleClick) {
      onBubbleClick();
      return;
    }
    setIsSettled((prev) => !prev);
  };

  return (
    <div
      className={embedded ? "techstack techstack-embedded" : "techstack"}
      ref={containerRef}
    >
      {!embedded && (
        <div className="techstack-header">
          <h2>My Techstack</h2>
          <button
            type="button"
            className="techstack-mode-btn"
            onClick={() => setIsSettled((prev) => !prev)}
            data-cursor="disable"
          >
            {isSettled ? "Release Bubbles" : "Click Bubbles to Settle Grid"}
          </button>
        </div>
      )}

      <div
        className="techstack-canvas-wrap"
        onClick={handleCanvasClick}
        onMouseLeave={handleCanvasMouseLeave}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleCanvasClick();
          }
        }}
        title={
          embedded
            ? "Click bubbles to explore the full Skills & Stack"
            : isSettled
            ? "Click to release bubbles"
            : "Click to settle bubbles into a static grid"
        }
        data-cursor="disable"
      >
        <Canvas
          frameloop={isInView ? "always" : "never"}
          dpr={[1, 1.25]}
          gl={{
            alpha: true,
            stencil: false,
            depth: true,
            antialias: true,
            powerPreference: "high-performance",
          }}
          camera={{ position: [0, 0, 20], fov: 32.5, near: 1, far: 100 }}
          onCreated={(state) => (state.gl.toneMappingExposure = 1.4)}
          className="tech-canvas"
        >
          <ambientLight intensity={1.15} />
          <spotLight
            position={[20, 20, 25]}
            penumbra={1}
            angle={0.2}
            color="white"
          />
          <directionalLight position={[0, 5, -4]} intensity={2} />
          <Physics gravity={[0, 0, 0]} paused={!isInView}>
            <Pointer isActive={isInView} isSettled={isSettled} />
            {spheres.map((props, i) => (
              <SphereGeo
                key={i}
                scale={props.scale}
                position={props.position}
                gridPosition={props.gridPosition}
                material={materials[props.materialIndex]}
                isActive={isInView}
                isSettled={isSettled}
                onBubblePointerOver={handleBubblePointerOver}
                onBubblePointerOut={handleBubblePointerOut}
              />
            ))}
          </Physics>
          <Environment
            files="/models/char_enviorment.hdr"
            environmentIntensity={0.45}
            environmentRotation={[0, 4, 2]}
          />
        </Canvas>
      </div>

      {embedded && (
        <div
          className={`techstack-embedded-hint ${
            isBubbleHovered ? "techstack-embedded-hint-visible" : ""
          }`}
          aria-hidden="true"
        >
          <span className="techstack-hint-dot" />
          <span>Click anywhere on the bubbles to open Skills &amp; Stack</span>
        </div>
      )}
    </div>
  );
};

export default TechStack;
