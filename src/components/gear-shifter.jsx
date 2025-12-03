import { useState, useRef } from "react"
import { motion, useMotionValue, animate, useTransform } from "framer-motion"

export default function GearShifter({ currentGear, setCurrentGear }) {
  const [isBreakingAway, setIsBreakingAway] = useState(false)
  const gears = [
    { id: "P", label: "Park", position: 0 },
    { id: "D", label: "Drive", position: 1 },
    { id: "R", label: "Reverse", position: 2 },
  ]

  // track the drag position
  const dragY = useMotionValue(0)
  const dragStartY = useRef(0)

  // height reference for calculations
  const containerRef = useRef(null)
  const trackHeight = 200

  // figure out snap positions
  const snapPositions = [-trackHeight / 2, 0, trackHeight / 2] // Park, Drive, Reverse

  const getClosestSnapIndex = (y) => {
    const distances = snapPositions.map((pos) => Math.abs(y - pos))
    const minDistance = Math.min(...distances)
    return distances.indexOf(minDistance)
  }

    // Haptic feedback simulation
    const triggerHapticFeedback = (gearLabel, intensity = 'medium') => {
    // Note: Web browsers don't support haptic feedback on iOS/macOS
    // This would ideally trigger a physical vibration/click sensation
    console.log(`HAPTIC FEEDBACK: Gear shifted to ${gearLabel} (${intensity} intensity)`)
    
    // Web Vibration API (Android only, not supported on iOS)
    if ('vibrate' in navigator) {
      const patterns = {
        light: [10],
        medium: [20],
        strong: [30, 10, 20]
      }
      navigator.vibrate(patterns[intensity] || patterns.medium)
      console.log(`Vibration triggered: ${patterns[intensity] || patterns.medium}ms`)
    } else {
      console.log(`Vibration not supported on this device/browser`)
    }
  }

  // resistance calculation
  const calculateResistance = (target, currentSnapIndex) => {
    const currentSnapPos = snapPositions[currentSnapIndex]
    const distanceFromSnap = Math.abs(target - currentSnapPos)
    const resistanceThreshold = 25 // breakaway distance !important!

    if (distanceFromSnap < resistanceThreshold) {
      // resistance before snap point "oomf feel"
      const resistanceFactor = 1 - distanceFromSnap / resistanceThreshold
      const resistance = resistanceFactor * 0.85 // 85% resistance at the snap point
      return currentSnapPos + (target - currentSnapPos) * (1 - resistance)
    }

    // after threshold, move more freely but still with some resistance
    return target
  }

  const handleDragStart = () => {
    dragStartY.current = dragY.get()
    setIsBreakingAway(false)
  }

  const handleDrag = () => {
    const currentY = dragY.get()
    const currentSnapIndex = getClosestSnapIndex(dragStartY.current)
    const distanceFromStart = Math.abs(currentY - dragStartY.current)

    // initial resistance breakaway check
    if (distanceFromStart > 25 && !isBreakingAway) {
      setIsBreakingAway(true)
      // Haptic feedback when breaking away from current gear
      console.log(`Breaking away from ${currentGear}`)
      triggerHapticFeedback('breakaway', 'light')
    }

    // update gear based (proximity to snap positions)
    const closestIndex = getClosestSnapIndex(currentY)
    const targetGear = gears[closestIndex]
    const threshold = 60

    if (Math.abs(currentY - snapPositions[closestIndex]) < threshold) {
      if (currentGear !== targetGear.id) {
        setCurrentGear(targetGear.id)
        // Haptic feedback when entering new gear zone
        console.log(`Entering ${targetGear.label} zone`)
        triggerHapticFeedback(targetGear.label, 'light')
      }
    }
  }

  // snap to closest gear
  const handleDragEnd = () => {
    const currentY = dragY.get()
    const closestIndex = getClosestSnapIndex(currentY)
    const targetPosition = snapPositions[closestIndex]
    const targetGear = gears[closestIndex]

    const previousGear = currentGear
    setCurrentGear(targetGear.id)
    setIsBreakingAway(false)

    // Strong haptic feedback when gear locks into position
    if (previousGear !== targetGear.id) {
      console.log(`GEAR LOCKED: ${previousGear} → ${targetGear.label}`)
      triggerHapticFeedback(targetGear.label, 'strong')
    } else {
      console.log(`Returned to ${targetGear.label}`)
      triggerHapticFeedback(targetGear.label, 'medium')
    }

    // spring motion
    animate(dragY, targetPosition, {
      type: "spring",
      damping: 18,
      stiffness: 280,
      velocity: 100,
    })
  }

  // transform for visual feedback when breaking away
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
        {/* gear labels */}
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

        {/* track */}
        <div className="absolute w-1 bg-gray-200 rounded-full" style={{ height: `${trackHeight}px` }}></div>

        {/* snap position indicators */}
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

        {/* gear stalk */}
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
          initial={{ y: -trackHeight / 2 }} // start at "Park"
        >
          <div
            className={`w-12 h-12 rounded-full bg-gradient-to-br from-gray-50 to-gray-150 flex items-center justify-center border transition-colors duration-200 ${
              isBreakingAway ? "border-blue-200" : "border-gray-200"
            }`}
          >
            <span className="text-xl font-bold text-gray-800">{currentGear}</span>
          </div>
        </motion.div>

        {/* current gear */}
        <div className="absolute -right-24 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-90 text-white px-4 py-3 rounded-xl shadow-lg">
          <div className="text-xs uppercase tracking-wider opacity-70 mb-1">Current</div>
          <div className="text-xl font-semibold">{gears.find((g) => g.id === currentGear)?.label}</div>
        </div>

        {/* resistance indicator */}
        {!isBreakingAway && (
          <div className="absolute -bottom-8 text-xs text-gray-400 text-center">Pull firmly to shift</div>
        )}
      </div>
    </div>
  )
}
