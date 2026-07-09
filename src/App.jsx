import { Canvas, useFrame, useLoader } from '@react-three/fiber'
import React from 'react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'

const RUNNERS = ['Asli', 'Mehmet', 'Gamze', 'Eslem', 'Mustafa', 'Arda', 'Ege', 'Elif']
const CHASERS = ['Murat', 'Dursun Abi', 'Mennan Abi']
const ASSET_BASE = import.meta.env.BASE_URL
const FACE_URLS = {
  Asli: `${ASSET_BASE}asli-face.jpg`,
  Mehmet: `${ASSET_BASE}mehmet-face.jpg`,
  Eslem: `${ASSET_BASE}eslem-face.jpg`,
  Arda: `${ASSET_BASE}arda-face.jpg`,
  Ege: `${ASSET_BASE}ege-face.jpg`,
  Elif: `${ASSET_BASE}elif-face.jpg`,
  Murat: `${ASSET_BASE}murat-face.jpg`,
  'Dursun Abi': `${ASSET_BASE}dursun-abi-face.jpg`,
  'Mennan Abi': `${ASSET_BASE}mennan-abi-face.jpg`,
}
const PLAYER_RADIUS = 0.42
const CHASER_RADIUS = 0.48
const BOUNDS = { minX: -7.6, maxX: 7.6, minZ: -11.2, maxZ: 18.6 }
const OFFICE_DOOR_Z = 7.35

const obstacleData = [
  { name: 'garden-tree-1', type: 'tree', pos: [-5.9, 0.9, 16.1], size: [0.9, 1.8, 0.9], color: '#2f9d52' },
  { name: 'garden-tree-2', type: 'tree', pos: [5.9, 0.9, 15.4], size: [0.9, 1.8, 0.9], color: '#32c36c' },
  { name: 'garden-tree-3', type: 'tree', pos: [-6.3, 0.9, 11.8], size: [0.9, 1.8, 0.9], color: '#2f9d52' },
  { name: 'garden-tree-4', type: 'tree', pos: [6.2, 0.9, 11.1], size: [0.9, 1.8, 0.9], color: '#32c36c' },
  { name: 'garden-person-1', type: 'person', pos: [-2.7, 0.75, 14.5], size: [0.7, 1.5, 0.7], color: '#1b85c8' },
  { name: 'garden-person-2', type: 'person', pos: [2.5, 0.75, 13.2], size: [0.7, 1.5, 0.7], color: '#0b7f83' },
  { name: 'garden-bench-1', pos: [0, 0.35, 15.6], size: [2.0, 0.7, 0.5], color: '#ffffff' },
  { name: 'garden-planter-1', pos: [-3.9, 0.32, 10.1], size: [1.45, 0.64, 0.65], color: '#0b7f83' },
  { name: 'garden-planter-2', pos: [3.9, 0.32, 10.1], size: [1.45, 0.64, 0.65], color: '#0b7f83' },
  { name: 'reception-desk', pos: [-3.2, 0.45, 5.6], size: [2.5, 0.9, 0.9], color: '#0b7f83' },
  { name: 'lounge-sofa', pos: [3.9, 0.48, 5.55], size: [2.2, 0.95, 0.85], color: '#32c36c' },
  { name: 'glass-table', pos: [3.7, 0.32, 3.95], size: [1.45, 0.64, 0.85], color: '#b7edf5' },
  { name: 'meeting-table', pos: [-3.3, 0.35, -5.7], size: [3.1, 0.7, 1.45], color: '#ffffff' },
  { name: 'meeting-chair-1', pos: [-1.2, 0.35, -5.7], size: [0.55, 0.7, 0.55], color: '#32c36c' },
  { name: 'meeting-chair-2', pos: [-5.4, 0.35, -5.7], size: [0.55, 0.7, 0.55], color: '#32c36c' },
  { name: 'desk-1', pos: [2.4, 0.35, -1.3], size: [2.1, 0.7, 1.15], color: '#e7f7ff' },
  { name: 'desk-2', pos: [2.6, 0.35, -4.0], size: [2.1, 0.7, 1.15], color: '#e7f7ff' },
  { name: 'desk-3', pos: [2.6, 0.35, -7.2], size: [2.1, 0.7, 1.15], color: '#e7f7ff' },
  { name: 'office-chair-1', pos: [4.15, 0.34, -1.3], size: [0.55, 0.68, 0.55], color: '#1b85c8' },
  { name: 'office-chair-2', pos: [4.15, 0.34, -4.0], size: [0.55, 0.68, 0.55], color: '#1b85c8' },
  { name: 'office-chair-3', pos: [4.15, 0.34, -7.2], size: [0.55, 0.68, 0.55], color: '#1b85c8' },
  { name: 'kitchen-counter', pos: [-4.6, 0.45, 0.25], size: [2.45, 0.9, 0.75], color: '#d7fff0' },
  { name: 'fridge', pos: [-5.45, 0.95, 1.7], size: [0.82, 1.9, 0.72], color: '#f7fbff' },
  { name: 'kitchen-table', pos: [-3.1, 0.38, 1.8], size: [1.25, 0.76, 1.0], color: '#ffffff' },
  { name: 'second-floor-stair-block', pos: [5.15, 0.35, -9.4], size: [1.05, 0.7, 2.4], color: '#64c9df' },
]

function makeBox({ pos, size }) {
  const box = new THREE.Box3()
  const center = new THREE.Vector3(...pos)
  const half = new THREE.Vector3(size[0] / 2, size[1] / 2, size[2] / 2)
  box.min.copy(center).sub(half)
  box.max.copy(center).add(half)
  return box
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

function TextSprite({ children, position, scale = [1.8, 0.42, 1], color = '#073d55', background = 'rgba(255,255,255,0)' }) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 128
    const context = canvas.getContext('2d')
    context.clearRect(0, 0, canvas.width, canvas.height)
    context.fillStyle = background
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.font = '700 44px Arial'
    context.textAlign = 'center'
    context.textBaseline = 'middle'
    context.lineWidth = 8
    context.strokeStyle = '#ffffff'
    context.strokeText(children, canvas.width / 2, canvas.height / 2)
    context.fillStyle = color
    context.fillText(children, canvas.width / 2, canvas.height / 2)
    const map = new THREE.CanvasTexture(canvas)
    map.needsUpdate = true
    return map
  }, [background, children, color])

  return (
    <sprite position={position} scale={scale}>
      <spriteMaterial map={texture} transparent />
    </sprite>
  )
}

function PhotoHead({ url }) {
  const texture = useLoader(THREE.TextureLoader, url)

  useEffect(() => {
    texture.colorSpace = THREE.SRGBColorSpace
    texture.needsUpdate = true
  }, [texture])

  return (
    <sprite position={[0, 1.14, 0.32]} scale={[0.72, 0.9, 1]}>
      <spriteMaterial map={texture} />
    </sprite>
  )
}

function Character({ name, positionRef, bodyColor, headColor, faceUrl, speech }) {
  const group = useRef()

  useFrame(() => {
    if (!group.current) return
    group.current.position.copy(positionRef.current)
  })

  return (
    <group ref={group}>
      <mesh castShadow position={[0, 0.54, 0]}>
        <capsuleGeometry args={[0.28, 0.58, 8, 16]} />
        <meshStandardMaterial color={bodyColor} roughness={0.55} />
      </mesh>
      <mesh castShadow position={[0, 1.13, 0]}>
        <sphereGeometry args={[0.28, 24, 24]} />
        <meshStandardMaterial color={headColor} roughness={0.45} />
      </mesh>
      {faceUrl && <PhotoHead url={faceUrl} />}
      <TextSprite position={[0, 1.58, 0]} scale={[1.4, 0.35, 1]} color="#073d55">
        {name}
      </TextSprite>
      {speech && (
        <TextSprite position={[0.46, 2.0, 0]} scale={[2.2, 0.52, 1]} color="#0b7f83" background="rgba(255,255,255,0.88)">
          {speech}
        </TextSprite>
      )}
    </group>
  )
}

function Obstacle({ item }) {
  if (item.type === 'tree') {
    return (
      <group position={item.pos}>
        <mesh castShadow position={[0, -0.15, 0]}>
          <cylinderGeometry args={[0.18, 0.24, 1.1, 12]} />
          <meshStandardMaterial color="#8b6f47" roughness={0.75} />
        </mesh>
        <mesh castShadow position={[0, 0.65, 0]}>
          <sphereGeometry args={[0.65, 18, 18]} />
          <meshStandardMaterial color={item.color} roughness={0.62} />
        </mesh>
      </group>
    )
  }

  if (item.type === 'person') {
    return (
      <group position={item.pos}>
        <mesh castShadow position={[0, -0.05, 0]}>
          <capsuleGeometry args={[0.22, 0.58, 6, 12]} />
          <meshStandardMaterial color={item.color} roughness={0.58} />
        </mesh>
        <mesh castShadow position={[0, 0.62, 0]}>
          <sphereGeometry args={[0.22, 16, 16]} />
          <meshStandardMaterial color="#ffffff" roughness={0.45} />
        </mesh>
      </group>
    )
  }

  return (
    <group>
      <mesh castShadow receiveShadow position={item.pos}>
        <boxGeometry args={item.size} />
        <meshStandardMaterial color={item.color} roughness={0.62} />
      </mesh>
      {item.name.includes('chair') && (
        <mesh castShadow position={[item.pos[0], item.pos[1] + 0.42, item.pos[2] - 0.18]}>
          <boxGeometry args={[item.size[0], 0.62, 0.12]} />
          <meshStandardMaterial color={item.color} roughness={0.68} />
        </mesh>
      )}
      {item.name.includes('desk') && (
        <>
          <mesh castShadow position={[item.pos[0] - 0.42, item.pos[1] + 0.55, item.pos[2] - 0.18]}>
            <boxGeometry args={[0.7, 0.42, 0.08]} />
            <meshStandardMaterial color="#073d55" roughness={0.4} />
          </mesh>
          <mesh castShadow position={[item.pos[0] - 0.42, item.pos[1] + 0.26, item.pos[2] - 0.04]}>
            <boxGeometry args={[0.12, 0.25, 0.12]} />
            <meshStandardMaterial color="#0b7f83" roughness={0.5} />
          </mesh>
          <mesh castShadow position={[item.pos[0] + 0.45, item.pos[1] + 0.43, item.pos[2] + 0.22]}>
            <boxGeometry args={[0.42, 0.08, 0.32]} />
            <meshStandardMaterial color="#32c36c" roughness={0.55} />
          </mesh>
        </>
      )}
      {item.name.includes('fridge') && (
        <mesh castShadow position={[item.pos[0] + 0.43, item.pos[1] + 0.15, item.pos[2] - 0.38]}>
          <boxGeometry args={[0.05, 0.75, 0.05]} />
          <meshStandardMaterial color="#0b7f83" roughness={0.4} />
        </mesh>
      )}
      {item.name.includes('bench') && (
        <mesh castShadow position={[item.pos[0], item.pos[1] + 0.42, item.pos[2] + 0.18]}>
          <boxGeometry args={[item.size[0], 0.55, 0.12]} />
          <meshStandardMaterial color="#d8f4ff" roughness={0.6} />
        </mesh>
      )}
    </group>
  )
}

function OfficeShell() {
  return (
    <group>
      <mesh receiveShadow position={[0, -0.045, 14.2]}>
        <boxGeometry args={[17, 0.04, 10.5]} />
        <meshStandardMaterial color="#dff8e7" />
      </mesh>
      <mesh receiveShadow position={[0, 0, 13.5]}>
        <boxGeometry args={[4.6, 0.035, 8.7]} />
        <meshStandardMaterial color="#d8f4ff" />
      </mesh>
      <mesh receiveShadow position={[0, 0.012, 12.85]}>
        <boxGeometry args={[3.0, 0.045, 4.6]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      {[-6.8, 6.8].map((x) => (
        <mesh key={x} receiveShadow position={[x, 0.12, 14.2]}>
          <boxGeometry args={[0.25, 0.24, 9.2]} />
          <meshStandardMaterial color="#32c36c" />
        </mesh>
      ))}
      <TextSprite position={[0, 1.25, 17.9]} scale={[3.7, 0.75, 1]} color="#0b7f83" background="rgba(255,255,255,0.7)">
        i2i Bahcesi
      </TextSprite>
      <mesh receiveShadow position={[0, -0.02, 0]}>
        <boxGeometry args={[13.6, 0.04, 23.5]} />
        <meshStandardMaterial color="#eef9fb" />
      </mesh>
      <mesh receiveShadow position={[0, 1.85, 3.55]}>
        <boxGeometry args={[13.8, 3.7, 0.16]} />
        <meshStandardMaterial color="#e6f7ff" />
      </mesh>
      <TextSprite position={[0, 3.35, 3.66]} scale={[3.65, 0.75, 1]} color="#0b7f83">
        i2i systems
      </TextSprite>
      {[-4.8, -2.4, 2.4, 4.8].map((x) => (
        <group key={x}>
          <mesh receiveShadow position={[x, 1.25, 3.68]}>
            <boxGeometry args={[1.2, 0.8, 0.06]} />
            <meshStandardMaterial color="#8be4ff" transparent opacity={0.58} roughness={0.08} />
          </mesh>
          <mesh receiveShadow position={[x, 2.42, 3.68]}>
            <boxGeometry args={[1.2, 0.8, 0.06]} />
            <meshStandardMaterial color="#8be4ff" transparent opacity={0.58} roughness={0.08} />
          </mesh>
        </group>
      ))}
      <mesh receiveShadow position={[-3.4, 2.75, 0.4]}>
        <boxGeometry args={[3.8, 0.08, 21]} />
        <meshStandardMaterial color="#b7edf5" transparent opacity={0.2} />
      </mesh>
      <mesh receiveShadow position={[3.4, 2.75, 0.4]}>
        <boxGeometry args={[3.8, 0.08, 21]} />
        <meshStandardMaterial color="#b7edf5" transparent opacity={0.2} />
      </mesh>
      <mesh receiveShadow position={[0, 0.01, 8.2]}>
        <boxGeometry args={[4.8, 0.05, 3.8]} />
        <meshStandardMaterial color="#d8f4ff" />
      </mesh>
      <mesh receiveShadow position={[0, 0.08, 5.2]} rotation={[0, 0, 0]}>
        <boxGeometry args={[2.6, 0.16, 2.3]} />
        <meshStandardMaterial color="#64c9df" />
      </mesh>
      {[0, 1, 2, 3].map((step) => (
        <mesh key={step} receiveShadow position={[0, 0.08 + step * 0.08, 6.15 - step * 0.35]}>
          <boxGeometry args={[2.6, 0.16, 0.32]} />
          <meshStandardMaterial color={step % 2 ? '#ffffff' : '#32c36c'} />
        </mesh>
      ))}
      <mesh receiveShadow position={[0, 2.0, -11.75]}>
        <boxGeometry args={[13.8, 4.0, 0.14]} />
        <meshStandardMaterial color="#e6f7ff" />
      </mesh>
      {[-5.2, -2.6, 0, 2.6, 5.2].map((x) => (
        <mesh key={x} receiveShadow position={[x, 2.3, -11.62]}>
          <boxGeometry args={[1.25, 0.85, 0.06]} />
          <meshStandardMaterial color="#8be4ff" transparent opacity={0.55} roughness={0.08} />
        </mesh>
      ))}
      <mesh receiveShadow position={[-6.02, 1.1, -1]}>
        <boxGeometry args={[0.12, 2.2, 20]} />
        <meshStandardMaterial color="#eef9fb" />
      </mesh>
      <mesh receiveShadow position={[6.02, 1.1, -1]}>
        <boxGeometry args={[0.12, 2.2, 20]} />
        <meshStandardMaterial color="#eef9fb" />
      </mesh>
      <mesh receiveShadow position={[-3.2, 1.13, -3.8]}>
        <boxGeometry args={[0.1, 2.2, 4.6]} />
        <meshStandardMaterial color="#b7edf5" transparent opacity={0.55} />
      </mesh>
      <TextSprite position={[-4.45, 1.5, -3.9]} scale={[1.7, 0.4, 1]} color="#0b7f83">
        Toplanti Odasi
      </TextSprite>
      <TextSprite position={[-4.75, 1.45, 1.25]} scale={[1.35, 0.34, 1]} color="#0b7f83">
        Mutfak
      </TextSprite>
      <TextSprite position={[4.25, 1.5, -9.3]} scale={[1.55, 0.36, 1]} color="#0b7f83">
        2. Kat
      </TextSprite>
    </group>
  )
}

function Collectible({ item }) {
  return (
    <mesh castShadow position={[item.x, 0.35, item.z]} rotation={[0.4, item.spin, 0.2]}>
      <octahedronGeometry args={[0.28, 0]} />
      <meshStandardMaterial color="#32c36c" emissive="#0a4f35" emissiveIntensity={0.25} />
    </mesh>
  )
}

function MovingObstacle({ item }) {
  return (
    <mesh castShadow position={[item.x, 0.36, item.z]} rotation={[item.spin, item.spin, 0]}>
      <boxGeometry args={[0.62, 0.62, 0.62]} />
      <meshStandardMaterial color="#0b7f83" roughness={0.5} />
    </mesh>
  )
}

function GameScene({ runnerName, chaserName, status, onGameOver, onScore, onRestartRequest }) {
  const rolesSwapped = runnerName === 'Mehmet' && chaserName === 'Murat'
  const displayedRunnerName = rolesSwapped ? 'Murat' : runnerName
  const displayedChaserName = rolesSwapped ? 'Mehmet' : chaserName
  const keys = useRef({})
  const playerPos = useRef(new THREE.Vector3(0, 0, 16.4))
  const chaserPos = useRef(new THREE.Vector3(0, 0, 23.2))
  const obstacleBoxes = useMemo(() => obstacleData.map(makeBox), [])
  const collectibleId = useRef(1)
  const movingId = useRef(1)
  const scoreRef = useRef(0)
  const gameTimeRef = useRef(0)
  const spawnTimer = useRef(0)
  const hazardTimer = useRef(0)
  const jumpVelocity = useRef(0)
  const [collectibles, setCollectibles] = useState([{ id: 0, x: 3.7, z: 14.7, spin: 0 }])
  const [movingObstacles, setMovingObstacles] = useState([])

  const resetPositions = useCallback(() => {
    playerPos.current.set(0, 0, 16.4)
    chaserPos.current.set(0, 0, 23.2)
    scoreRef.current = 0
    gameTimeRef.current = 0
    spawnTimer.current = 0
    hazardTimer.current = 0
    jumpVelocity.current = 0
    setCollectibles([
      { id: 0, x: 3.7, z: 14.7, spin: 0 },
      { id: -1, x: -3.7, z: 8.9, spin: 0 },
    ])
    setMovingObstacles([])
  }, [])

  useEffect(() => {
    resetPositions()
  }, [runnerName, chaserName, resetPositions])

  useEffect(() => {
    const down = (event) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(event.key)) {
        event.preventDefault()
      }
      keys.current[event.key] = true
      if (status === 'gameOver' && event.key === 'Enter') onRestartRequest()
    }
    const up = (event) => {
      keys.current[event.key] = false
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
    }
  }, [status, onRestartRequest])

  useEffect(() => {
    if (status === 'active') resetPositions()
  }, [status, resetPositions])

  useFrame((_, delta) => {
    if (status !== 'active') return
    gameTimeRef.current += delta

    const move = new THREE.Vector3()
    if (keys.current.ArrowLeft || keys.current.a || keys.current.A) move.x -= 1
    if (keys.current.ArrowRight || keys.current.d || keys.current.D) move.x += 1
    if (keys.current.ArrowUp || keys.current.w || keys.current.W) move.z -= 1
    if (keys.current.ArrowDown || keys.current.s || keys.current.S) move.z += 1
    if ((keys.current[' '] || keys.current.Spacebar) && playerPos.current.y <= 0.01) {
      jumpVelocity.current = 5.2
    }

    jumpVelocity.current -= 11.5 * delta
    playerPos.current.y = Math.max(0, playerPos.current.y + jumpVelocity.current * delta)
    if (playerPos.current.y === 0 && jumpVelocity.current < 0) {
      jumpVelocity.current = 0
    }

    const previous = playerPos.current.clone()
    if (move.lengthSq() > 0) {
      move.normalize().multiplyScalar(4.6 * delta)
      playerPos.current.add(move)
      playerPos.current.x = clamp(playerPos.current.x, BOUNDS.minX, BOUNDS.maxX)
      playerPos.current.z = clamp(playerPos.current.z, BOUNDS.minZ, BOUNDS.maxZ)
    }

    const playerSphere = new THREE.Sphere(playerPos.current.clone().add(new THREE.Vector3(0, 0.55, 0)), PLAYER_RADIUS)
    if (obstacleBoxes.some((box) => box.intersectsSphere(playerSphere) && playerSphere.center.y < box.max.y + 0.35)) {
      playerPos.current.copy(previous)
    }

    const chaseDirection = playerPos.current.clone().sub(chaserPos.current)
    const chaseSpeed = 0.78 + Math.min(scoreRef.current / 95, 0.95)
    if (chaseDirection.lengthSq() > 0.01) {
      chaserPos.current.add(chaseDirection.normalize().multiplyScalar(chaseSpeed * delta))
    }

    spawnTimer.current += delta
    hazardTimer.current += delta

    if (spawnTimer.current > 2.4) {
      spawnTimer.current = 0
      const x = THREE.MathUtils.randFloat(BOUNDS.minX + 1, BOUNDS.maxX - 1)
      const z = THREE.MathUtils.randFloat(BOUNDS.minZ + 1.2, BOUNDS.maxZ - 1.2)
      setCollectibles((items) => [...items.slice(-6), { id: collectibleId.current++, x, z, spin: 0 }])
    }

    if (hazardTimer.current > 2.9) {
      hazardTimer.current = 0
      setMovingObstacles((items) => [
        ...items.slice(-5),
        {
          id: movingId.current++,
          x: THREE.MathUtils.randFloat(BOUNDS.minX + 1.5, BOUNDS.maxX - 1.5),
          z: BOUNDS.minZ,
          spin: 0,
          speed: THREE.MathUtils.randFloat(2.0, 3.2),
        },
      ])
    }

    setCollectibles((items) =>
      items
        .map((item) => ({ ...item, spin: item.spin + delta * 3 }))
        .filter((item) => {
          const distance = Math.hypot(playerPos.current.x - item.x, playerPos.current.z - item.z)
          if (distance < 0.75) {
            scoreRef.current += 10
            onScore(Math.round(scoreRef.current))
            return false
          }
          return true
        }),
    )

    setMovingObstacles((items) =>
      items
        .map((item) => ({ ...item, z: item.z + item.speed * delta, spin: item.spin + delta * 4 }))
        .filter((item) => {
          const distance = Math.hypot(playerPos.current.x - item.x, playerPos.current.z - item.z)
          if (distance < 0.72 && playerPos.current.y < 0.42) {
            onGameOver('Hareketli dosya kutusuna carptin.')
            return false
          }
          return item.z < BOUNDS.maxZ + 1
        }),
    )

    scoreRef.current += delta
    onScore(Math.round(scoreRef.current))

    if (gameTimeRef.current > 5 && playerPos.current.distanceTo(chaserPos.current) < PLAYER_RADIUS + CHASER_RADIUS) {
      onGameOver(`${displayedChaserName} seni yakaladi.`)
    }
  })

  return (
    <>
      <color attach="background" args={['#f7fcff']} />
      <fog attach="fog" args={['#f7fcff', 15, 34]} />
      <ambientLight intensity={0.78} />
      <directionalLight
        castShadow
        intensity={1.45}
        position={[5, 10, 12]}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <PerspectiveRig playerPos={playerPos} />
      <OfficeShell />
      {obstacleData.map((item) => (
        <Obstacle key={item.name} item={item} />
      ))}
      {collectibles.map((item) => (
        <Collectible key={item.id} item={item} />
      ))}
      {movingObstacles.map((item) => (
        <MovingObstacle key={item.id} item={item} />
      ))}
      <Character
        name={displayedRunnerName}
        positionRef={playerPos}
        bodyColor="#32c36c"
        headColor="#ffffff"
        faceUrl={FACE_URLS[displayedRunnerName] || null}
      />
      <Character
        name={displayedChaserName}
        positionRef={chaserPos}
        bodyColor="#0b7f83"
        headColor="#cfefff"
        faceUrl={FACE_URLS[displayedChaserName] || null}
        speech={rolesSwapped ? 'Muratçım kaçmasana' : null}
      />
      <TextSprite position={[0, 2.15, 16.2]} scale={[4.1, 0.7, 1]} color="#073d55" background="rgba(255,255,255,0.72)">
        Bahceden ofise gir, Space ile zipla
      </TextSprite>
      {rolesSwapped && status === 'active' && (
        <TextSprite position={[0, 3.0, 15.6]} scale={[5.2, 0.78, 1]} color="#0b7f83" background="rgba(255,255,255,0.78)">
          Roller degisti: Mehmet kovaliyor, Murat kaciyor
        </TextSprite>
      )}
    </>
  )
}

function PerspectiveRig({ playerPos }) {
  useFrame(({ camera }) => {
    const target = playerPos.current
    camera.position.lerp(new THREE.Vector3(target.x, 8.6, target.z + 9.8), 0.08)
    camera.lookAt(target.x, 0.7, target.z - 2.4)
  })
  return null
}

function SelectField({ label, value, options, onChange }) {
  return (
    <label className="select-field">
      <span>{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  )
}

export default function App() {
  const [runnerName, setRunnerName] = useState(RUNNERS[0])
  const [chaserName, setChaserName] = useState(CHASERS[0])
  const [status, setStatus] = useState('menu')
  const [score, setScore] = useState(0)
  const [message, setMessage] = useState('')
  const rolesSwapped = runnerName === 'Mehmet' && chaserName === 'Murat'

  const startGame = () => {
    setScore(0)
    setMessage(rolesSwapped ? 'Roller degisti: Mehmet kovaliyor, Murat kaciyor.' : '')
    setStatus('active')
  }

  const gameOver = useCallback((reason) => {
    setMessage(reason)
    setStatus('gameOver')
  }, [])

  return (
    <main className="app">
      <Canvas shadows camera={{ position: [0, 8.6, 24.5], fov: 50 }}>
        <GameScene
          runnerName={runnerName}
          chaserName={chaserName}
          status={status}
          onGameOver={gameOver}
          onScore={setScore}
          onRestartRequest={startGame}
        />
      </Canvas>

      <section className="overlay">
        <div className="brand">
          <span className="brand-mark">i2i</span>
          <span>Systems Office Chase</span>
        </div>
        {status === 'active' && rolesSwapped && (
          <div className="swap-pill">Roller degisti: Mehmet kovaliyor, Murat kaciyor</div>
        )}
        <div className="score">Skor: {score}</div>
      </section>

      {status === 'active' && rolesSwapped && (
        <div className="heart-layer" aria-hidden="true">
          <span>♥</span>
          <span>♥</span>
          <span>♥</span>
          <span>♥</span>
          <span>♥</span>
          <span>♥</span>
        </div>
      )}

      {status !== 'active' && (
        <section className="menu-panel">
          <h1>i2i Systems Ofis Kovalamaca</h1>
          <p>
            Bahceden basla, merdivenden camli iki katli ofise gir, ortak alanda, toplanti odasinda ve mutfakta kac.
            Agaclar, insanlar, masalar, sandalyeler ve mutfak esyalari engel; yesil kristalleri topla.
          </p>
          <div className="selectors">
            <SelectField label="Kacan kisi" value={runnerName} options={RUNNERS} onChange={setRunnerName} />
            <SelectField label="Kovalayan kisi" value={chaserName} options={CHASERS} onChange={setChaserName} />
          </div>
          {rolesSwapped && (
            <strong className="role-swap">Roller degisti: Mehmet kovaliyor, Murat kaciyor.</strong>
          )}
          {status === 'gameOver' && <strong className="game-over">{message}</strong>}
          <button type="button" onClick={startGame}>
            {status === 'gameOver' ? 'Tekrar Baslat' : 'Oyuna Basla'}
          </button>
          <small>Kontroller: Ok tuslari veya WASD ile hareket, Space ile zipla. Game Over sonrasi Enter ile yeniden baslayabilirsin.</small>
        </section>
      )}
    </main>
  )
}
