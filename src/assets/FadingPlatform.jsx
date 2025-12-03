// Did not use because it was too buggy

import { useRef, useMemo, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'

export default function FadingPlatform({ currentGear }) {
  const diskMat = useRef()
  const isDriveOrReverse = currentGear === 'D' || currentGear === 'R'

  const showShadow = !isDriveOrReverse
  const diskTargetOpacity = showShadow ? 0.2 : 0.0

  // makes initial opacity matches state on first render (no flash)
  useEffect(() => {
    if (diskMat.current) diskMat.current.opacity = diskTargetOpacity
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // run once

  useFrame(() => {
    if (!diskMat.current) return
    diskMat.current.opacity = THREE.MathUtils.lerp(
      diskMat.current.opacity,
      diskTargetOpacity,
      0.15 // fade speed
    )
  })

  return (
    <>
      {/* SHADOW CATCHER — instant toggle */}
      <mesh
        visible={showShadow}
        receiveShadow
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0.5]}
      >
        <circleGeometry args={[2.5, 64]} />
        <shadowMaterial opacity={0.1} />
      </mesh>

      {/* TRANSLUCENT DISK — fades */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0.5]}>
        <circleGeometry args={[2.5, 64]} />
        <meshStandardMaterial
          ref={diskMat}
          color="black"
          transparent
          opacity={showShadow ? 0.2 : 0.0}  // initial snap
          depthWrite={false}                 // maybe helps avoid artifacts while fading
          roughness={0.8}
          metalness={0.1}
        />
      </mesh>
    </>
  )
}
