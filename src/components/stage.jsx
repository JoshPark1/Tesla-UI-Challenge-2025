import { Canvas, useThree, useFrame } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { ModelY } from '../assets/ModelY'
import { useEffect, useRef, useMemo } from 'react'
import * as THREE from 'three'
import DirectionArrow from '../assets/DirectionArrow'
import Platform from '../assets/Platform'

function CameraLogger() {
  const { camera, gl } = useThree()
  const axesHelper = new THREE.AxesHelper(5)

  useEffect(() => {
    const logPosition = (event) => {
      if (event.key === ' ') { // Spacebar
        event.preventDefault()
        console.log('=== CAMERA INFO ===')
        console.log('Camera position:', camera.position.toArray())
        console.log('Camera rotation:', [camera.rotation.x, camera.rotation.y, camera.rotation.z])
        
        // try to get OrbitControls target from the camera's lookAt direction
        const direction = new THREE.Vector3()
        camera.getWorldDirection(direction)
        console.log('Camera looking direction:', direction.toArray())
        
        // also log what the camera is looking at (approximately)
        const target = camera.position.clone().add(direction.multiplyScalar(5))
        console.log('Approximate target:', target.toArray())
        console.log('==================')
      }
    }
    
    const canvas = gl.domElement
    canvas.addEventListener('keydown', logPosition)
    canvas.focus() // Make sure canvas can receive focus
    
    window.addEventListener('keydown', logPosition)
    
    return () => {
      canvas.removeEventListener('keydown', logPosition)
      window.removeEventListener('keydown', logPosition)
    }
  }, [camera, gl])
  
  return null
}


function CameraController({ currentGear }) {
  const { camera, controls } = useThree()
  const targetPosition = useRef(new THREE.Vector3())

  useEffect(() => {
    const birdsEye = currentGear === 'D' || currentGear === 'R'
    if (controls) controls.enabled = !birdsEye
    targetPosition.current.set(
      birdsEye ? 0.0 : 3.6,
      birdsEye ? 8.5 : 1.5,
      birdsEye ? 0.0 : -1.8
    )
  }, [currentGear, controls])

  useFrame(() => {
    camera.position.lerp(targetPosition.current, 0.1)
    if (currentGear === 'D' || currentGear === 'R') {
      camera.rotation.set(-1.57, 0.0, -1.56)
    } else {
      camera.lookAt(0.025, 0.0, 1.5)
    }
  })

  return null
}


export default function Stage({ currentGear }) {
  const carRef = useRef()

  return (
    <Canvas camera={{ position: [3.6, 1.5, -1.8], fov: 50 }} shadows onCreated={({ gl }) => { gl.shadowMap.enabled = true }}>
      {/* <axesHelper args={[5]} /> */}
      <CameraLogger />

      <ambientLight intensity={0.75} />
      <directionalLight
        position={[5, 10, 1]}
        intensity={1}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={50}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
      />

      <OrbitControls
        makeDefault
        target={[0.025, 0.0, 1.5]}
      />

      <CameraController currentGear={currentGear} />

      <ModelY ref={carRef} castShadow />

      <Platform currentGear={currentGear} />

        {/* Direction arrow */}
      <DirectionArrow currentGear={currentGear} />
    </Canvas>
  )
}