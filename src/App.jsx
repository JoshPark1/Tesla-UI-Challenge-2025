// App.jsx
import { useState, useEffect, useRef } from 'react'
import './App.css'
import GearShifter from './components/gear-shifter'
import Stage from './components/stage'

function App() {
  const [currentGear, setCurrentGear] = useState("P")
  const [isMobile, setIsMobile] = useState(false)
  const wsRef = useRef(null)

  // connect once
  useEffect(() => {
    const ws = new WebSocket("ws://localhost:1234")
    wsRef.current = ws

    ws.onopen = () => console.log("WebSocket connected")
    ws.onerror = (err) => console.error("WebSocket error", err)
    ws.onclose = () => console.log("WebSocket closed")

    return () => ws.close()
  }, [])

  // send to socket whenever gear changes
  useEffect(() => {
    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return

    // map P/D/R
    const map = { P: "park", D: "drive", R: "reverse" }
    const value = map[currentGear]
    if (value) {
      console.log(`Sending gear: ${value}`)
      wsRef.current.send(value)
    }
  }, [currentGear])

  useEffect(() => {
    const checkIsMobile = () => {
      const mobile =
        window.innerWidth < 768 ||
        /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
          navigator.userAgent
        )
      setIsMobile(mobile)
    }

    checkIsMobile()
    window.addEventListener('resize', checkIsMobile)
    return () => window.removeEventListener('resize', checkIsMobile)
  }, [])

  return (
    <div className="fixed top-0 left-0 w-full h-full flex bg-gradient-to-b from-gray-50 to-gray-200">
      {isMobile ? (
        <div className="w-full h-full flex items-center justify-center">
          <GearShifter currentGear={currentGear} setCurrentGear={setCurrentGear} />
        </div>
      ) : (
        <>
          <div className='pl-20 absolute'>
            <GearShifter currentGear={currentGear} setCurrentGear={setCurrentGear} />
          </div>
          <Stage currentGear={currentGear} />
        </>
      )}
    </div>
  )
}

export default App
