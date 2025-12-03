import * as THREE from 'three'
import { useRef, useMemo, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'

export default function Platform( { currentGear }) {
    const showDisks = currentGear !== 'D' && currentGear !== 'R'
    
    return (
        <group visible={showDisks}>
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.5]}>
            <circleGeometry args={[2.5, 64]} />
            <shadowMaterial opacity={0.1} />
        </mesh>

        {/* translucent disk */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0.5]}>
            <circleGeometry args={[2.5, 64]} />
            <meshStandardMaterial
            color="black"
            transparent
            opacity={0.2}
            roughness={0.8}
            metalness={0.1}
            />
        </mesh>
        </group> 
    )
}

