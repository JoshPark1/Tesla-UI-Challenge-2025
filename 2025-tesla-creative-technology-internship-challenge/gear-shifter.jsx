"use client"

import { useState, useRef } from "react"
import { motion, useMotionValue, animate, useTransform } from "framer-motion"

export default function GearShifter({ currentGear, setCurrentGear }) {
  const [isBreakingAway, setIsBreakingAway] = useState(false)
  const gears = [
    { id: "P", label: "Park", position: 0 },
    { id: "D", label: "Drive", position: 1 },
    { id: "R", label: "Reverse", position: 2 },
  ]

  // Track the drag position
  const dragY = useMotionValue(0)
  const dragStartY = useRef(0)

  // Container height reference for calculations
  const containerRef = useRef(null)
  const trackHeight = 200

  // Calculate the snap positions based on available track space
  const snapPositions = [-trackHeight / 2, 0, trackHeight / 2] // Park, Drive, Reverse

  // Get the current position index based on drag position
  const getClosestSnapIndex = (y) => {
    const distances = snapPositions.map((pos) => Math.abs(y - pos))
    const minDistance = Math.min(...distances)
    return distances.indexOf(minDistance)
  }

  // Calculate resistance based on distance from current snap position
  const calculateResistance = (target, currentSnapIndex) => {
    const currentSnapPos = snapPositions[currentSnapIndex]
    const distanceFromSnap = Math.abs(target - currentSnapPos)
    const resistanceThreshold = 25 // Distance before it "breaks away"

    if (distanceFromSnap < resistanceThreshold) {
      // Strong resistance near the snap position
      const resistanceFactor = 1 - distanceFromSnap / resistanceThreshold
      const resistance = resistanceFactor * 0.85 // 85% resistance at the snap point
      return currentSnapPos + (target - currentSnapPos) * (1 - resistance)
    }

    // Once past the threshold, move more freely but still with some resistance
    return target
  }

  // Handle drag start
  const handleDragStart = () => {
    dragStartY.current = dragY.get()
    setIsBreakingAway(false)
  }

  // Handle drag to provide real-time feedback and resistance
  const handleDrag = () => {
    const currentY = dragY.get()
    const currentSnapIndex = getClosestSnapIndex(dragStartY.current)
    const distanceFromStart = Math.abs(currentY - dragStartY.current)

    // Check if we've broken away from the initial resistance
    if (distanceFromStart > 25 && !isBreakingAway) {
      setIsBreakingAway(true)
    }

    // Update gear based on proximity to snap positions
    const closestIndex = getClosestSnapIndex(currentY)
    const targetGear = gears[closestIndex]
    const threshold = 60

    if (Math.abs(currentY - snapPositions[closestIndex]) < threshold) {
      if (currentGear !== targetGear.id) {
        setCurrentGear(targetGear.id)
      }
    }
  }

  // Handle drag end - snap to closest position
  const handleDragEnd = () => {
    const currentY = dragY.get()
    const closestIndex = getClosestSnapIndex(currentY)
    const targetPosition = snapPositions[closestIndex]
    const targetGear = gears[closestIndex]

    // Update state immediately
    setCurrentGear(targetGear.id)
    setIsBreakingAway(false)

    // Animate to the snap position with satisfying spring
    animate(dragY, targetPosition, {
      type: "spring",
      damping: 18,
      stiffness: 280,
      velocity: 100,
    })
  }

  // Transform for visual feedback when breaking away
  const scale = useTransform(
    dragY,
    snapPositions.map((pos) => pos - 30).concat(snapPositions.map((pos) => pos + 30)),
    [1, 1.02, 1, 1.02, 1, 1.02],
  )

  return (
    // <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 p-6">
    <div className="flex flex-col items-center justify-center min-h-screen p-6">

      <div
        className="relative w-32 h-96 bg-white rounded-full shadow-lg flex flex-col items-center justify-center"
        ref={containerRef}
      >
        {/* Gear labels positioned to the left of the track */}
        <div className="absolute -left-16 inset-y-0 flex flex-col justify-around">
          {gears.map((gear, index) => (
            <div
              key={gear.id}
              className={`text-center transition-all duration-300 ${
                currentGear === gear.id ? "text-black font-semibold text-lg scale-110" : "text-gray-400 text-base"
              }`}
            >
              <div className="font-medium">{gear.id}</div>
              <div className="text-xs opacity-70">{gear.label}</div>
            </div>
          ))}
        </div>

        {/* Track */}
        <div className="absolute w-1 bg-gray-200 rounded-full" style={{ height: `${trackHeight}px` }}></div>

        {/* Snap position indicators */}
        {snapPositions.map((pos, index) => (
          <div
            key={index}
            className={`absolute w-3 h-3 rounded-full transition-all duration-300 ${
              currentGear === gears[index].id ? "bg-blue-500 scale-125" : "bg-gray-300"
            }`}
            style={{
              transform: `translateY(${pos}px)`,
              left: "50%",
              marginLeft: "-6px",
            }}
          />
        ))}

        {/* Draggable knob */}
        <motion.div
          className={`absolute w-16 h-16 bg-white rounded-full shadow-xl flex items-center justify-center cursor-grab active:cursor-grabbing z-10 border-2 transition-colors duration-200 ${
            isBreakingAway ? "border-blue-300" : "border-gray-100"
          }`}
          style={{
            y: dragY,
            scale: scale,
            boxShadow: isBreakingAway
              ? "0 12px 40px rgba(59, 130, 246, 0.15), 0 4px 16px rgba(0, 0, 0, 0.08)"
              : "0 8px 32px rgba(0, 0, 0, 0.12), 0 4px 16px rgba(0, 0, 0, 0.08)",
          }}
          drag="y"
          dragConstraints={{
            top: -trackHeight / 2,
            bottom: trackHeight / 2,
          }}
          dragElastic={0.02}
          dragTransition={{
            power: 0.1,
            timeConstant: 300,
            modifyTarget: (target) => {
              const currentSnapIndex = getClosestSnapIndex(dragStartY.current)
              return calculateResistance(target, currentSnapIndex)
            },
          }}
          onDragStart={handleDragStart}
          onDrag={handleDrag}
          onDragEnd={handleDragEnd}
          whileDrag={{
            scale: isBreakingAway ? 1.08 : 1.02,
            transition: { duration: 0.1 },
          }}
          whileTap={{ scale: 0.98 }}
          transition={{ type: "spring", damping: 25, stiffness: 400 }}
          initial={{ y: -trackHeight / 2 }} // Start at Park position
        >
          <div
            className={`w-12 h-12 rounded-full bg-gradient-to-br from-gray-50 to-gray-150 flex items-center justify-center border transition-colors duration-200 ${
              isBreakingAway ? "border-blue-200" : "border-gray-200"
            }`}
          >
            <span className="text-xl font-bold text-gray-800">{currentGear}</span>
          </div>
        </motion.div>

        {/* Current gear indicator */}
        <div className="absolute -right-24 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-90 text-white px-4 py-3 rounded-xl shadow-lg">
          <div className="text-xs uppercase tracking-wider opacity-70 mb-1">Current</div>
          <div className="text-xl font-semibold">{gears.find((g) => g.id === currentGear)?.label}</div>
        </div>

        {/* Resistance indicator */}
        {!isBreakingAway && (
          <div className="absolute -bottom-8 text-xs text-gray-400 text-center">Pull firmly to shift</div>
        )}
      </div>
    </div>
  )
}
