'use client';

import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import type { ThreeDIconName } from '@/lib/threeDIcons';

type ThreeDIconCanvasProps = {
  name: ThreeDIconName;
  hovered: boolean;
  accent?: string;
  secondaryAccent?: string;
  neutral?: string;
};

type Palette = {
  primary: string;
  secondary: string;
  accent: string;
  neutral: string;
  shadow: string;
};

function metalProps(color: string, metalness = 0.45, roughness = 0.2) {
  return { color, metalness, roughness };
}

function Connector({
  start,
  end,
  color,
  thickness = 0.06,
}: {
  start: [number, number, number];
  end: [number, number, number];
  color: string;
  thickness?: number;
}) {
  const startVec = new THREE.Vector3(...start);
  const endVec = new THREE.Vector3(...end);
  const direction = endVec.clone().sub(startVec);
  const midpoint = startVec.clone().add(endVec).multiplyScalar(0.5);
  const quaternion = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    direction.clone().normalize()
  );

  return (
    <mesh position={midpoint} quaternion={quaternion}>
      <cylinderGeometry args={[thickness, thickness, direction.length(), 14]} />
      <meshStandardMaterial {...metalProps(color, 0.5, 0.25)} />
    </mesh>
  );
}

function Stage({ palette }: { palette: Palette }) {
  return (
    <>
      <ambientLight intensity={1.2} />
      <hemisphereLight args={[palette.accent, '#020617', 0.95]} />
      <directionalLight position={[3, 4, 5]} intensity={1.6} color="#ffffff" />
      <pointLight position={[-3, 2, 3]} intensity={0.9} color={palette.secondary} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.2, 0]}>
        <circleGeometry args={[0.92, 40]} />
        <meshBasicMaterial color={palette.shadow} transparent opacity={0.18} />
      </mesh>
    </>
  );
}

function BrandModel({ palette }: { palette: Palette }) {
  return (
    <group>
      <mesh rotation={[Math.PI / 2, 0, Math.PI / 6]}>
        <cylinderGeometry args={[0.72, 0.72, 0.28, 6]} />
        <meshStandardMaterial {...metalProps(palette.primary, 0.75, 0.2)} />
      </mesh>
      <mesh rotation={[0, 0, -0.8]} position={[0.15, 0.1, 0]}>
        <cylinderGeometry args={[0.1, 0.1, 1.45, 18]} />
        <meshStandardMaterial {...metalProps(palette.secondary, 0.35, 0.32)} />
      </mesh>
      <mesh position={[0.72, -0.45, 0]}>
        <sphereGeometry args={[0.16, 24, 24]} />
        <meshStandardMaterial {...metalProps(palette.accent, 0.6, 0.22)} />
      </mesh>
    </group>
  );
}

function BrainModel({ palette }: { palette: Palette }) {
  const nodes: Array<[number, number, number]> = [
    [-0.48, 0.28, 0.05],
    [0.48, 0.28, -0.04],
    [-0.36, -0.12, -0.08],
    [0.36, -0.12, 0.08],
    [0, 0.56, 0],
    [0, -0.48, 0],
  ];

  return (
    <group scale={1.02}>
      {nodes.map((node, index) => (
        <mesh key={`brain-${index}`} position={node}>
          <sphereGeometry args={[index === 4 ? 0.27 : 0.3, 24, 24]} />
          <meshStandardMaterial
            {...metalProps(index % 2 === 0 ? palette.primary : palette.secondary, 0.4, 0.18)}
            emissive={palette.accent}
            emissiveIntensity={0.12}
          />
        </mesh>
      ))}
      <Connector start={nodes[0]} end={nodes[4]} color={palette.accent} />
      <Connector start={nodes[1]} end={nodes[4]} color={palette.accent} />
      <Connector start={nodes[0]} end={nodes[2]} color={palette.accent} />
      <Connector start={nodes[1]} end={nodes[3]} color={palette.accent} />
      <Connector start={nodes[2]} end={nodes[5]} color={palette.accent} />
      <Connector start={nodes[3]} end={nodes[5]} color={palette.accent} />
      <mesh position={[0, -0.9, 0]} rotation={[0, 0, Math.PI / 8]}>
        <cylinderGeometry args={[0.08, 0.12, 0.45, 16]} />
        <meshStandardMaterial {...metalProps(palette.neutral, 0.35, 0.3)} />
      </mesh>
    </group>
  );
}

function ChartModel({ palette }: { palette: Palette }) {
  return (
    <group>
      {[
        { position: [-0.5, -0.25, 0] as [number, number, number], height: 0.8, color: palette.primary },
        { position: [0, -0.08, 0] as [number, number, number], height: 1.15, color: palette.secondary },
        { position: [0.5, 0.08, 0] as [number, number, number], height: 1.45, color: palette.accent },
      ].map((bar) => (
        <mesh key={`${bar.position[0]}-${bar.height}`} position={bar.position}>
          <boxGeometry args={[0.28, bar.height, 0.28]} />
          <meshStandardMaterial {...metalProps(bar.color, 0.35, 0.22)} />
        </mesh>
      ))}
      <mesh position={[0.05, 0.38, 0.36]} rotation={[0.3, 0, -0.5]}>
        <cylinderGeometry args={[0.05, 0.05, 1.55, 14]} />
        <meshStandardMaterial {...metalProps(palette.neutral, 0.55, 0.22)} />
      </mesh>
      <mesh position={[0.65, 0.88, 0.48]} rotation={[0.1, 0.2, -0.5]}>
        <coneGeometry args={[0.16, 0.32, 18]} />
        <meshStandardMaterial {...metalProps(palette.accent, 0.4, 0.2)} />
      </mesh>
    </group>
  );
}

function NeuralModel({ palette }: { palette: Palette }) {
  const nodes: Array<[number, number, number]> = [
    [-0.65, 0.38, 0],
    [-0.62, -0.28, 0],
    [0, 0.05, 0.08],
    [0.62, 0.48, 0],
    [0.64, -0.42, 0],
  ];

  return (
    <group>
      <Connector start={nodes[0]} end={nodes[2]} color={palette.primary} />
      <Connector start={nodes[1]} end={nodes[2]} color={palette.primary} />
      <Connector start={nodes[2]} end={nodes[3]} color={palette.secondary} />
      <Connector start={nodes[2]} end={nodes[4]} color={palette.secondary} />
      {nodes.map((node, index) => (
        <mesh key={`neural-${index}`} position={node}>
          <sphereGeometry args={[index === 2 ? 0.24 : 0.18, 24, 24]} />
          <meshStandardMaterial
            {...metalProps(
              index === 2 ? palette.accent : index < 2 ? palette.primary : palette.secondary,
              0.45,
              0.18
            )}
          />
        </mesh>
      ))}
    </group>
  );
}

function CameraModel({ palette }: { palette: Palette }) {
  return (
    <group>
      <mesh>
        <boxGeometry args={[1.4, 0.92, 0.56]} />
        <meshStandardMaterial {...metalProps(palette.neutral, 0.48, 0.26)} />
      </mesh>
      <mesh position={[0.12, 0, 0.34]}>
        <cylinderGeometry args={[0.32, 0.42, 0.32, 28]} />
        <meshStandardMaterial {...metalProps(palette.primary, 0.3, 0.18)} />
      </mesh>
      <mesh position={[0.12, 0, 0.54]}>
        <cylinderGeometry args={[0.17, 0.22, 0.08, 28]} />
        <meshStandardMaterial {...metalProps(palette.accent, 0.65, 0.16)} />
      </mesh>
      <mesh position={[-0.38, 0.18, 0.3]}>
        <sphereGeometry args={[0.08, 20, 20]} />
        <meshStandardMaterial {...metalProps(palette.secondary, 0.55, 0.2)} />
      </mesh>
      <mesh position={[-0.3, 0.46, 0]}>
        <boxGeometry args={[0.4, 0.18, 0.22]} />
        <meshStandardMaterial {...metalProps(palette.secondary, 0.35, 0.24)} />
      </mesh>
    </group>
  );
}

function MicrophoneModel({ palette }: { palette: Palette }) {
  return (
    <group rotation={[0.08, 0, -0.22]}>
      <mesh position={[0, 0.42, 0]}>
        <capsuleGeometry args={[0.22, 0.45, 8, 16]} />
        <meshStandardMaterial {...metalProps(palette.primary, 0.35, 0.18)} />
      </mesh>
      <mesh position={[0, -0.2, 0]} rotation={[0, 0, 0.12]}>
        <cylinderGeometry args={[0.08, 0.1, 0.82, 16]} />
        <meshStandardMaterial {...metalProps(palette.neutral, 0.62, 0.2)} />
      </mesh>
      <mesh position={[0, -0.72, 0]}>
        <boxGeometry args={[0.55, 0.08, 0.18]} />
        <meshStandardMaterial {...metalProps(palette.secondary, 0.28, 0.32)} />
      </mesh>
    </group>
  );
}

function PackageModel({ palette }: { palette: Palette }) {
  return (
    <group rotation={[0.08, 0.45, 0]}>
      <mesh>
        <boxGeometry args={[1.15, 1.05, 1.05]} />
        <meshStandardMaterial {...metalProps(palette.primary, 0.18, 0.44)} />
      </mesh>
      <mesh position={[0, 0.02, 0.54]}>
        <boxGeometry args={[0.18, 1.06, 0.08]} />
        <meshStandardMaterial {...metalProps(palette.accent, 0.28, 0.26)} />
      </mesh>
      <mesh position={[0, 0.54, 0]}>
        <boxGeometry args={[1.16, 0.08, 0.18]} />
        <meshStandardMaterial {...metalProps(palette.secondary, 0.24, 0.32)} />
      </mesh>
    </group>
  );
}

function WalletModel({ palette }: { palette: Palette }) {
  return (
    <group>
      <mesh rotation={[0.1, -0.2, 0.04]}>
        <boxGeometry args={[1.3, 0.86, 0.38]} />
        <meshStandardMaterial {...metalProps(palette.neutral, 0.22, 0.3)} />
      </mesh>
      <mesh position={[0.14, 0.08, 0.18]} rotation={[0.1, -0.2, 0.04]}>
        <boxGeometry args={[1.3, 0.62, 0.16]} />
        <meshStandardMaterial {...metalProps(palette.primary, 0.18, 0.26)} />
      </mesh>
      <mesh position={[-0.4, 0.22, 0.34]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.2, 0.2, 0.08, 28]} />
        <meshStandardMaterial {...metalProps(palette.accent, 0.74, 0.14)} />
      </mesh>
    </group>
  );
}

function LaptopModel({ palette }: { palette: Palette }) {
  return (
    <group>
      <mesh position={[0, 0.18, -0.04]} rotation={[-0.18, 0, 0]}>
        <boxGeometry args={[1.35, 0.9, 0.08]} />
        <meshStandardMaterial {...metalProps(palette.primary, 0.68, 0.16)} />
      </mesh>
      <mesh position={[0, 0.18, 0.02]} rotation={[-0.18, 0, 0]}>
        <boxGeometry args={[1.14, 0.68, 0.03]} />
        <meshStandardMaterial {...metalProps(palette.accent, 0.12, 0.05)} />
      </mesh>
      <mesh position={[0, -0.42, 0.18]} rotation={[0.18, 0, 0]}>
        <boxGeometry args={[1.55, 0.12, 0.96]} />
        <meshStandardMaterial {...metalProps(palette.neutral, 0.6, 0.22)} />
      </mesh>
    </group>
  );
}

function MobileDeviceModel({
  palette,
  width,
  height,
  strap = false,
}: {
  palette: Palette;
  width: number;
  height: number;
  strap?: boolean;
}) {
  return (
    <group rotation={[0.1, -0.34, strap ? 0.1 : 0]}>
      <mesh>
        <boxGeometry args={[width, height, 0.18]} />
        <meshStandardMaterial {...metalProps(palette.neutral, 0.58, 0.22)} />
      </mesh>
      <mesh position={[0, 0, 0.1]}>
        <boxGeometry args={[width * 0.82, height * 0.8, 0.04]} />
        <meshStandardMaterial {...metalProps(palette.primary, 0.14, 0.08)} />
      </mesh>
      <mesh position={[width * 0.22, height * 0.32, 0.14]}>
        <sphereGeometry args={[0.06, 18, 18]} />
        <meshStandardMaterial {...metalProps(palette.accent, 0.78, 0.14)} />
      </mesh>
      {strap ? (
        <>
          <mesh position={[0, height * 0.74, -0.02]}>
            <boxGeometry args={[width * 0.44, height * 0.7, 0.08]} />
            <meshStandardMaterial {...metalProps(palette.secondary, 0.2, 0.34)} />
          </mesh>
          <mesh position={[0, -height * 0.74, -0.02]}>
            <boxGeometry args={[width * 0.44, height * 0.7, 0.08]} />
            <meshStandardMaterial {...metalProps(palette.secondary, 0.2, 0.34)} />
          </mesh>
        </>
      ) : null}
    </group>
  );
}

function HeadphonesModel({ palette }: { palette: Palette }) {
  return (
    <group rotation={[0.2, 0.22, 0]}>
      <mesh rotation={[0, 0, Math.PI]}>
        <torusGeometry args={[0.62, 0.12, 18, 48, Math.PI]} />
        <meshStandardMaterial {...metalProps(palette.primary, 0.32, 0.22)} />
      </mesh>
      <mesh position={[-0.56, -0.2, 0]}>
        <cylinderGeometry args={[0.18, 0.22, 0.46, 20]} />
        <meshStandardMaterial {...metalProps(palette.secondary, 0.24, 0.26)} />
      </mesh>
      <mesh position={[0.56, -0.2, 0]}>
        <cylinderGeometry args={[0.18, 0.22, 0.46, 20]} />
        <meshStandardMaterial {...metalProps(palette.secondary, 0.24, 0.26)} />
      </mesh>
    </group>
  );
}

function BuildingModel({ palette, awning = false }: { palette: Palette; awning?: boolean }) {
  return (
    <group rotation={[0.06, 0.3, 0]}>
      <mesh position={[0, -0.1, 0]}>
        <boxGeometry args={[1.18, 0.88, 1.02]} />
        <meshStandardMaterial {...metalProps(palette.neutral, 0.22, 0.38)} />
      </mesh>
      <mesh position={[0, 0.46, 0]} rotation={[0, 0, Math.PI / 4]}>
        <coneGeometry args={[0.92, 0.46, 4]} />
        <meshStandardMaterial {...metalProps(palette.primary, 0.22, 0.28)} />
      </mesh>
      <mesh position={[0, 0.12, 0.55]}>
        <boxGeometry args={[1.06, 0.18, 0.12]} />
        <meshStandardMaterial {...metalProps(palette.accent, 0.18, 0.26)} />
      </mesh>
      <mesh position={[0, -0.22, 0.54]}>
        <boxGeometry args={[0.28, 0.48, 0.08]} />
        <meshStandardMaterial {...metalProps(palette.secondary, 0.18, 0.32)} />
      </mesh>
      {awning ? (
        <mesh position={[0, -0.02, 0.6]}>
          <boxGeometry args={[1, 0.14, 0.14]} />
          <meshStandardMaterial {...metalProps(palette.secondary, 0.18, 0.24)} />
        </mesh>
      ) : null}
    </group>
  );
}

function LocationModel({ palette }: { palette: Palette }) {
  return (
    <group rotation={[0.18, 0.2, 0]}>
      <mesh position={[0, 0.14, 0]}>
        <sphereGeometry args={[0.42, 28, 28]} />
        <meshStandardMaterial {...metalProps(palette.primary, 0.28, 0.18)} />
      </mesh>
      <mesh position={[0, -0.48, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.28, 0.86, 24]} />
        <meshStandardMaterial {...metalProps(palette.secondary, 0.24, 0.22)} />
      </mesh>
      <mesh position={[0, 0.14, 0.2]}>
        <sphereGeometry args={[0.12, 16, 16]} />
        <meshStandardMaterial {...metalProps(palette.accent, 0.74, 0.12)} />
      </mesh>
    </group>
  );
}

function SearchModel({ palette }: { palette: Palette }) {
  return (
    <group rotation={[0.12, -0.2, -0.28]}>
      <mesh>
        <torusGeometry args={[0.48, 0.12, 16, 36]} />
        <meshStandardMaterial {...metalProps(palette.primary, 0.34, 0.2)} />
      </mesh>
      <mesh position={[0.52, -0.52, 0]} rotation={[0, 0, -0.6]}>
        <cylinderGeometry args={[0.08, 0.1, 0.82, 18]} />
        <meshStandardMaterial {...metalProps(palette.secondary, 0.6, 0.18)} />
      </mesh>
    </group>
  );
}

function PhoneModel({ palette }: { palette: Palette }) {
  return (
    <group rotation={[0.16, 0.08, -0.72]}>
      <mesh>
        <torusGeometry args={[0.55, 0.12, 14, 40, Math.PI * 0.8]} />
        <meshStandardMaterial {...metalProps(palette.primary, 0.42, 0.2)} />
      </mesh>
      <mesh position={[-0.36, 0.26, 0]}>
        <sphereGeometry args={[0.12, 18, 18]} />
        <meshStandardMaterial {...metalProps(palette.secondary, 0.52, 0.16)} />
      </mesh>
      <mesh position={[0.36, 0.26, 0]}>
        <sphereGeometry args={[0.12, 18, 18]} />
        <meshStandardMaterial {...metalProps(palette.secondary, 0.52, 0.16)} />
      </mesh>
    </group>
  );
}

function ClockModel({ palette }: { palette: Palette }) {
  return (
    <group rotation={[0.18, -0.18, 0]}>
      <mesh>
        <cylinderGeometry args={[0.72, 0.72, 0.18, 32]} />
        <meshStandardMaterial {...metalProps(palette.neutral, 0.6, 0.18)} />
      </mesh>
      <mesh position={[0, 0, 0.1]}>
        <cylinderGeometry args={[0.58, 0.58, 0.04, 32]} />
        <meshStandardMaterial {...metalProps(palette.primary, 0.12, 0.08)} />
      </mesh>
      <mesh position={[0.08, 0.08, 0.16]} rotation={[0, 0, -0.4]}>
        <boxGeometry args={[0.42, 0.05, 0.04]} />
        <meshStandardMaterial {...metalProps(palette.accent, 0.8, 0.12)} />
      </mesh>
      <mesh position={[-0.08, -0.16, 0.16]} rotation={[0, 0, 0.88]}>
        <boxGeometry args={[0.28, 0.05, 0.04]} />
        <meshStandardMaterial {...metalProps(palette.secondary, 0.72, 0.14)} />
      </mesh>
    </group>
  );
}

function MapModel({ palette }: { palette: Palette }) {
  return (
    <group rotation={[0.1, -0.18, 0]}>
      <mesh position={[-0.34, 0, 0]}>
        <boxGeometry args={[0.34, 1.02, 0.12]} />
        <meshStandardMaterial {...metalProps(palette.primary, 0.18, 0.28)} />
      </mesh>
      <mesh position={[0, 0.04, 0]}>
        <boxGeometry args={[0.4, 1.08, 0.12]} />
        <meshStandardMaterial {...metalProps(palette.secondary, 0.18, 0.28)} />
      </mesh>
      <mesh position={[0.36, -0.04, 0]}>
        <boxGeometry args={[0.32, 0.94, 0.12]} />
        <meshStandardMaterial {...metalProps(palette.neutral, 0.18, 0.34)} />
      </mesh>
      <group position={[0.02, 0.16, 0.18]} scale={[0.36, 0.36, 0.36]}>
        <LocationModel palette={palette} />
      </group>
    </group>
  );
}

function ChatModel({ palette }: { palette: Palette }) {
  return (
    <group rotation={[0.08, -0.18, 0.02]}>
      <mesh>
        <boxGeometry args={[1.2, 0.84, 0.22]} />
        <meshStandardMaterial {...metalProps(palette.primary, 0.22, 0.22)} />
      </mesh>
      <mesh position={[-0.26, -0.48, 0]} rotation={[0, 0, 0.5]}>
        <boxGeometry args={[0.32, 0.18, 0.18]} />
        <meshStandardMaterial {...metalProps(palette.primary, 0.22, 0.22)} />
      </mesh>
      {[-0.32, 0, 0.32].map((x) => (
        <mesh key={`chat-dot-${x}`} position={[x, 0, 0.16]}>
          <sphereGeometry args={[0.08, 18, 18]} />
          <meshStandardMaterial {...metalProps(palette.accent, 0.65, 0.14)} />
        </mesh>
      ))}
    </group>
  );
}

function BookModel({ palette }: { palette: Palette }) {
  return (
    <group rotation={[0.1, -0.18, 0]}>
      <mesh position={[-0.18, 0, 0]} rotation={[0, 0.18, 0]}>
        <boxGeometry args={[0.6, 0.96, 0.18]} />
        <meshStandardMaterial {...metalProps(palette.primary, 0.18, 0.32)} />
      </mesh>
      <mesh position={[0.18, 0, 0]} rotation={[0, -0.18, 0]}>
        <boxGeometry args={[0.6, 0.96, 0.18]} />
        <meshStandardMaterial {...metalProps(palette.secondary, 0.18, 0.32)} />
      </mesh>
      <mesh position={[0, 0, 0.12]}>
        <boxGeometry args={[0.08, 0.92, 0.14]} />
        <meshStandardMaterial {...metalProps(palette.accent, 0.32, 0.18)} />
      </mesh>
    </group>
  );
}

function SignalModel({ palette }: { palette: Palette }) {
  return (
    <group rotation={[0.08, -0.15, 0]}>
      <mesh position={[0, -0.52, 0]}>
        <boxGeometry args={[0.18, 0.6, 0.18]} />
        <meshStandardMaterial {...metalProps(palette.neutral, 0.56, 0.2)} />
      </mesh>
      {[0.45, 0.76, 1.08].map((radius, index) => (
        <mesh key={`signal-${radius}`} rotation={[Math.PI / 2, 0, Math.PI]}>
          <torusGeometry args={[radius, 0.05, 10, 40, Math.PI]} />
          <meshStandardMaterial
            {...metalProps(
              index === 2 ? palette.accent : index === 1 ? palette.secondary : palette.primary,
              0.3,
              0.18
            )}
          />
        </mesh>
      ))}
      <mesh position={[0, -0.16, 0]}>
        <sphereGeometry args={[0.12, 18, 18]} />
        <meshStandardMaterial {...metalProps(palette.accent, 0.72, 0.14)} />
      </mesh>
    </group>
  );
}

function TrophyModel({ palette }: { palette: Palette }) {
  return (
    <group rotation={[0.08, -0.18, 0]}>
      <mesh position={[0, 0.18, 0]}>
        <cylinderGeometry args={[0.4, 0.24, 0.5, 24]} />
        <meshStandardMaterial {...metalProps(palette.accent, 0.76, 0.14)} />
      </mesh>
      <mesh position={[0, -0.3, 0]}>
        <cylinderGeometry args={[0.08, 0.12, 0.36, 16]} />
        <meshStandardMaterial {...metalProps(palette.neutral, 0.54, 0.18)} />
      </mesh>
      <mesh position={[0, -0.62, 0]}>
        <boxGeometry args={[0.56, 0.14, 0.3]} />
        <meshStandardMaterial {...metalProps(palette.primary, 0.38, 0.22)} />
      </mesh>
    </group>
  );
}

function LeafModel({ palette }: { palette: Palette }) {
  return (
    <group rotation={[0.18, -0.2, -0.42]}>
      <mesh scale={[0.72, 1.12, 0.28]}>
        <sphereGeometry args={[0.56, 24, 24]} />
        <meshStandardMaterial {...metalProps(palette.primary, 0.12, 0.28)} />
      </mesh>
      <mesh position={[-0.12, -0.58, 0]} rotation={[0, 0, 0.22]}>
        <cylinderGeometry args={[0.04, 0.06, 0.62, 14]} />
        <meshStandardMaterial {...metalProps(palette.secondary, 0.24, 0.3)} />
      </mesh>
    </group>
  );
}

function UserModel({ palette }: { palette: Palette }) {
  return (
    <group>
      <mesh position={[0, 0.36, 0]}>
        <sphereGeometry args={[0.34, 24, 24]} />
        <meshStandardMaterial {...metalProps(palette.primary, 0.24, 0.22)} />
      </mesh>
      <mesh position={[0, -0.46, 0]}>
        <capsuleGeometry args={[0.32, 0.44, 6, 14]} />
        <meshStandardMaterial {...metalProps(palette.secondary, 0.2, 0.28)} />
      </mesh>
    </group>
  );
}

function IconModel({ name, palette }: { name: ThreeDIconName; palette: Palette }) {
  switch (name) {
    case 'brand':
    case 'tool':
      return <BrandModel palette={palette} />;
    case 'brain':
      return <BrainModel palette={palette} />;
    case 'chart':
    case 'dashboard':
    case 'lightning':
      return <ChartModel palette={palette} />;
    case 'neural':
    case 'badge':
      return <NeuralModel palette={palette} />;
    case 'camera':
      return <CameraModel palette={palette} />;
    case 'microphone':
      return <MicrophoneModel palette={palette} />;
    case 'wallet':
      return <WalletModel palette={palette} />;
    case 'package':
    case 'save':
    case 'trash':
    case 'cart':
    case 'briefcase':
      return <PackageModel palette={palette} />;
    case 'laptop':
      return <LaptopModel palette={palette} />;
    case 'smartphone':
      return <MobileDeviceModel palette={palette} width={0.82} height={1.45} />;
    case 'tablet':
      return <MobileDeviceModel palette={palette} width={1.18} height={1.52} />;
    case 'smartwatch':
      return <MobileDeviceModel palette={palette} width={0.94} height={1.1} strap />;
    case 'headphones':
      return <HeadphonesModel palette={palette} />;
    case 'shop':
      return <BuildingModel palette={palette} awning />;
    case 'home':
      return <BuildingModel palette={palette} />;
    case 'location':
      return <LocationModel palette={palette} />;
    case 'phone':
      return <PhoneModel palette={palette} />;
    case 'clock':
      return <ClockModel palette={palette} />;
    case 'search':
    case 'eye':
      return <SearchModel palette={palette} />;
    case 'chat':
      return <ChatModel palette={palette} />;
    case 'book':
      return <BookModel palette={palette} />;
    case 'signal':
      return <SignalModel palette={palette} />;
    case 'trophy':
    case 'success':
      return <TrophyModel palette={palette} />;
    case 'leaf':
      return <LeafModel palette={palette} />;
    case 'user':
      return <UserModel palette={palette} />;
    case 'map':
      return <MapModel palette={palette} />;
    case 'warning':
      return <SignalModel palette={palette} />;
    default:
      return <BrandModel palette={palette} />;
  }
}

function Scene({
  name,
  hovered,
  accent,
  secondaryAccent,
  neutral,
}: Omit<ThreeDIconCanvasProps, 'name'> & { name: ThreeDIconName }) {
  const palette: Palette = {
    primary: accent || '#6366f1',
    secondary: secondaryAccent || '#8b5cf6',
    accent: '#67e8f9',
    neutral: neutral || '#cbd5e1',
    shadow: '#020617',
  };

  return (
    <group
      rotation={[0.3, hovered ? 0.92 : 0.56, hovered ? 0.08 : -0.05]}
      scale={hovered ? 1.06 : 1}
      position={[0, hovered ? 0.06 : 0, 0]}
    >
      <IconModel name={name} palette={palette} />
    </group>
  );
}

export function ThreeDIconCanvas({
  name,
  hovered,
  accent,
  secondaryAccent,
  neutral,
}: ThreeDIconCanvasProps) {
  const palette: Palette = {
    primary: accent || '#6366f1',
    secondary: secondaryAccent || '#8b5cf6',
    accent: '#67e8f9',
    neutral: neutral || '#cbd5e1',
    shadow: '#020617',
  };

  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 1.25]}
      gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
      camera={{ position: [0, 0.15, 5.4], fov: 28 }}
      style={{ width: '100%', height: '100%' }}
    >
      <Stage palette={palette} />
      <Scene
        name={name}
        hovered={hovered}
        accent={accent}
        secondaryAccent={secondaryAccent}
        neutral={neutral}
      />
    </Canvas>
  );
}
