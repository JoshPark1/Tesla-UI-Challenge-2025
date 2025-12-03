import { useRef, useEffect, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'

export default function DirectionArrow({ currentGear }) {
  const arrowRef = useRef()
  const [isVisible, setIsVisible] = useState(false)
  const [position, setPosition] = useState([0, 0, 0])
  const [rotation, setRotation] = useState(0)

  useEffect(() => {
    if (currentGear === 'D') {
      setIsVisible(true)
      setPosition([0, 0.1, 3.5])
      setRotation(90) // forward
    } else if (currentGear === 'R') {
      setIsVisible(true)
      setPosition([0, 0.1, 3.5]) 
      setRotation(-90) // backward
    } else {
      setIsVisible(false)
    }
  }, [currentGear])

  // fade in/out animation
  useFrame(() => {
    if (arrowRef.current) {
      const targetOpacity = isVisible ? 1 : 0
      const currentOpacity = parseFloat(arrowRef.current.style.opacity) || 0
      const newOpacity = THREE.MathUtils.lerp(currentOpacity, targetOpacity, 0.1)
      arrowRef.current.style.opacity = newOpacity
    }
  })

  return (
    <Html
      position={position}
      center
      transform
      occlude={false}
      rotation={[-Math.PI / 2, 0, 0]} //lay flat on ground
      style={{
        pointerEvents: 'none',
        userSelect: 'none'
      }}
    >
      <div
        ref={arrowRef}
        style={{
          opacity: 0,
          transform: `rotate(${rotation}deg) scale(1)`, // scale
          transition: 'transform 0.3s ease',
          filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.5))'
        }}
      >
        <img 
          src="/arrow.svg" 
          alt="Direction Arrow"
          style={{
            width: '80px',
            height: '80px',
            display: 'block'
          }}
        />
      </div>
    </Html>
  )
}