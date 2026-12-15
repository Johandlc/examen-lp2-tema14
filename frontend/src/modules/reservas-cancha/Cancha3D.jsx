import { useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

/**
 * "Producto" del hero del DESIGN-2: una cancha sintética en 3D sobre fondo negro.
 * El color de la página viene solo de este objeto (como la fotografía en la guía).
 */
const LARGO = 10
const ANCHO = 6.25

function texturaCesped() {
  const W = 1600, H = 1000
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const g = c.getContext('2d')
  const franjas = 14
  for (let i = 0; i < franjas; i++) {
    g.fillStyle = i % 2 ? '#2c8a45' : '#33994e'
    g.fillRect((W / franjas) * i, 0, W / franjas + 1, H)
  }
  g.strokeStyle = 'rgba(255,255,255,0.95)'
  g.lineWidth = 7
  const m = 50
  g.strokeRect(m, m, W - 2 * m, H - 2 * m)
  g.beginPath(); g.moveTo(W / 2, m); g.lineTo(W / 2, H - m); g.stroke()
  g.beginPath(); g.arc(W / 2, H / 2, 120, 0, Math.PI * 2); g.stroke()
  g.fillStyle = '#fff'
  g.beginPath(); g.arc(W / 2, H / 2, 9, 0, Math.PI * 2); g.fill()
  for (const lado of [0, 1]) {
    const x = lado ? W - m : m
    const dir = lado ? -1 : 1
    g.strokeRect(lado ? x - 220 : x, H / 2 - 230, 220, 460)
    g.strokeRect(lado ? x - 80 : x, H / 2 - 110, 80, 220)
    g.beginPath(); g.arc(x + dir * 160, H / 2, 8, 0, Math.PI * 2); g.fill()
    g.beginPath(); g.arc(x + dir * 160, H / 2, 120, lado ? Math.PI - 0.92 : -0.92, lado ? Math.PI + 0.92 : 0.92); g.stroke()
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

function Arco({ x }) {
  const dir = Math.sign(x)
  const blanco = <meshStandardMaterial color="#f5f5f5" roughness={0.4} />
  return (
    <group position={[x, 0, 0]}>
      {[-0.7, 0.7].map((z) => (
        <mesh key={z} position={[0, 0.3, z]} castShadow>
          <boxGeometry args={[0.05, 0.6, 0.05]} />{blanco}
        </mesh>
      ))}
      <mesh position={[0, 0.6, 0]} castShadow>
        <boxGeometry args={[0.05, 0.05, 1.45]} />{blanco}
      </mesh>
      <mesh position={[dir * 0.2, 0.3, 0]}>
        <boxGeometry args={[0.4, 0.6, 1.4]} />
        <meshStandardMaterial color="#ffffff" transparent opacity={0.12} wireframe />
      </mesh>
    </group>
  )
}

function Reflector({ x, z }) {
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 1.2, 0]}>
        <cylinderGeometry args={[0.03, 0.04, 2.4, 8]} />
        <meshStandardMaterial color="#2a2a2a" />
      </mesh>
      <mesh position={[0, 2.45, 0]}>
        <boxGeometry args={[0.35, 0.12, 0.12]} />
        <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={2} />
      </mesh>
    </group>
  )
}

function Balon() {
  const ref = useRef()
  useFrame((state) => {
    const t = state.clock.elapsedTime * 0.55
    ref.current.position.x = Math.sin(t) * 3.2
    ref.current.position.z = Math.sin(t * 2) * 1.1
    ref.current.position.y = 0.1 + Math.abs(Math.sin(t * 3.2)) * 0.55
    ref.current.rotation.x += 0.05
    ref.current.rotation.z += 0.03
  })
  return (
    <mesh ref={ref} castShadow>
      <icosahedronGeometry args={[0.1, 1]} />
      <meshStandardMaterial color="#ffffff" roughness={0.35} flatShading />
    </mesh>
  )
}

function Complejo({ centrado }) {
  const grupo = useRef()
  const textura = useMemo(texturaCesped, [])
  const { size } = useThree()
  const ancho = !centrado && size.width > 900 // en pantallas anchas se corre a la derecha para dejar libre el titular

  useFrame((state) => {
    const t = state.clock.elapsedTime
    grupo.current.rotation.y = THREE.MathUtils.lerp(grupo.current.rotation.y, -0.35 + Math.sin(t * 0.15) * 0.18 + state.pointer.x * 0.25, 0.04)
    grupo.current.position.y = Math.sin(t * 0.6) * 0.05
  })

  return (
    <group ref={grupo} position-x={ancho ? 1.6 : 0} scale={ancho ? 0.92 : 0.8}>
      <mesh position={[0, -0.14, 0]} receiveShadow>
        <boxGeometry args={[LARGO + 0.8, 0.26, ANCHO + 0.8]} />
        <meshStandardMaterial color="#161616" roughness={0.9} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[LARGO, ANCHO]} />
        <meshStandardMaterial map={textura} roughness={0.95} />
      </mesh>
      <Arco x={-LARGO / 2 + 0.31} />
      <Arco x={LARGO / 2 - 0.31} />
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => (
        <Reflector key={`${a}${b}`} x={a * (LARGO / 2 + 0.25)} z={b * (ANCHO / 2 + 0.25)} />
      ))}
      <Balon />
    </group>
  )
}

export default function Cancha3D({ centrado = false }) {
  const reducido = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  return (
    <Canvas shadows dpr={[1, 1.75]} frameloop={reducido ? 'demand' : 'always'}
      camera={{ position: [0, 7.4, 12.5], fov: 34 }}
      onCreated={({ camera }) => camera.lookAt(0, -0.8, 0)}
      gl={{ antialias: true, alpha: true }}>
      <fog attach="fog" args={['#111111', 12, 24]} />
      <ambientLight intensity={0.35} />
      <directionalLight position={[3, 9, 5]} intensity={2.4} castShadow
        shadow-mapSize={[1024, 1024]} shadow-camera-left={-7} shadow-camera-right={7} shadow-camera-top={6} shadow-camera-bottom={-6} />
      <directionalLight position={[-6, 4, -4]} intensity={0.5} color="#bcd6ff" />
      <Complejo centrado={centrado} />
    </Canvas>
  )
}
