import { useRef, Suspense } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Sphere, MeshDistortMaterial, OrbitControls } from '@react-three/drei'

function NeuralOrb() {
  const meshRef = useRef()
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = state.clock.elapsedTime * 0.15
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.2
      meshRef.current.distort = 0.4 + Math.sin(state.clock.elapsedTime * 0.5) * 0.1
    }
  })
  return (
    <Sphere ref={meshRef} args={[1.6, 128, 128]}>
      <MeshDistortMaterial
        color="#A78BFA"
        attach="material"
        distort={0.45}
        speed={2.5}
        roughness={0.1}
        metalness={0.8}
        emissive="#6d28d9"
        emissiveIntensity={0.4}
      />
    </Sphere>
  )
}

function GlowRing() {
  const ringRef = useRef()
  useFrame((state) => {
    if (ringRef.current) {
      ringRef.current.rotation.x = Math.PI / 3 + state.clock.elapsedTime * 0.05
      ringRef.current.rotation.z = state.clock.elapsedTime * 0.1
    }
  })
  return (
    <mesh ref={ringRef}>
      <torusGeometry args={[2.4, 0.04, 16, 120]} />
      <meshStandardMaterial color="#F472B6" emissive="#F472B6" emissiveIntensity={0.8} />
    </mesh>
  )
}

function GlowRing2() {
  const ringRef = useRef()
  useFrame((state) => {
    if (ringRef.current) {
      ringRef.current.rotation.y = Math.PI / 4 + state.clock.elapsedTime * 0.07
      ringRef.current.rotation.x = state.clock.elapsedTime * 0.03
    }
  })
  return (
    <mesh ref={ringRef}>
      <torusGeometry args={[3, 0.025, 16, 120]} />
      <meshStandardMaterial color="#14B8A6" emissive="#14B8A6" emissiveIntensity={0.6} />
    </mesh>
  )
}

export default function NeuralOrbScene({ interactive = false }) {
  return (
    <Canvas
      camera={{ position: [0, 0, 5], fov: 50 }}
      gl={{ antialias: true, alpha: true }}
      style={{ background: 'transparent' }}
    >
      <ambientLight intensity={0.3} />
      <directionalLight position={[5, 5, 5]} intensity={1.2} color="#A78BFA" />
      <directionalLight position={[-5, -3, -5]} intensity={0.6} color="#F472B6" />
      <pointLight position={[0, 0, 4]} intensity={1.5} color="#A78BFA" distance={8} />
      <pointLight position={[3, 3, 0]} intensity={0.8} color="#14B8A6" distance={6} />
      <Suspense fallback={null}>
        <NeuralOrb />
        <GlowRing />
        <GlowRing2 />
      </Suspense>
      {interactive && <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.5} />}
    </Canvas>
  )
}
