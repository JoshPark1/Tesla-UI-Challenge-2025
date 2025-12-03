# Tesla UI Challenge — 3D Gear Shifter Experience

## Overview
This project is an interactive gear shifter UI inspired by Tesla's in-car interface, built for the Tesla UI Design Challenge.

It uses React with React Three Fiber and drei to render a 3D Tesla Model Y and dynamically change the scene based on the selected gear. The user can interact with the gear selector to switch between P, D, and R, reflecting actual driving states. Depending on the gear, the camera angle adjusts, and 3D elements such as the circular platform appear or disappear to mimic real driving conditions.

## Features
• 3D Tesla Model Y loaded from `.glb` with `useGLTF`
• Gear-dependent camera transitions for immersive feedback
• Conditional mesh visibility — e.g., platform disappears in Drive and Reverse
• WebSocket integration to send gear state strings to mock WebSocket server
• Mobile-responsive design that shows only the gear shifter interface on mobile browsers
• Desktop experience includes full 3D scene with camera controls
• Shadow catching for realistic lighting

## Technology Stack
• **React** — UI framework
• **React Three Fiber** — 3D rendering
• **@react-three/drei** — helpers (OrbitControls, useGLTF, etc.)
• **Three.js** — underlying WebGL engine
• **WebSocket API** — real-time gear state communication
• **Vite** — fast build & dev environment

## Design Process

### 1. Research & User Experience Study
• **Real-world testing**: Test drove a Tesla Model Y at the dealership to understand the actual gear shifting experience and interface behavior
• **User interviews**: Conducted interviews with Tesla owners (my roommate + friends) to gather insights about their experiences, comfort levels, and any discomforts with the current system
• **Comparative analysis**: Studied existing car designs including both manual and automatic transmissions to understand familiar interaction patterns that users would be comfortable transitioning from

### 2. Prototyping in React Three Fiber
• Imported Model Y GLB file
• Added camera controls and lighting setup
• Created circular mesh platform as shadow catcher and visual reference

### 3. Interaction & State Management
• Implemented React `useState` to track current gear (P, D, R)
• Added event listeners for gear state changes
• Created gear-based visibility toggles for platform and scene elements
• Integrated WebSocket functionality to broadcast gear changes

### 4. Responsive Design Implementation
• Built mobile-first approach showing gear shifter interface only on mobile devices
• Desktop version provides full 3D scene experience with camera controls
• Optimized touch interactions for mobile gear selection

## Haptic Feedback Note
Tesla's real UI includes tactile cues when shifting gears. For this challenge, I explored haptic feedback integration in web environments, but support varies:

• **iOS Safari**: `navigator.vibrate()` is not supported — iPhone haptics require native apps (Swift/React Native)
• **Android Chrome**: `navigator.vibrate()` works for simple vibration patterns
• **MacBook Trackpad**: haptic click feedback is handled at OS/hardware level, not accessible via JavaScript

Due to these limitations, the haptic feedback feature is conceptual only in this build and would require native implementation for production.

## How to Run

1. **Unzip and Download the file:**

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start development server:**
   ```bash
   npm run dev
   ```

4. **Open browser at:**
   ```
   http://localhost:5173
   ```

## Future Improvements
• Implement native haptic feedback for mobile via PWA or hybrid frameworks
• Add animated gear lever movement
• Add small diagram on mobile to indicate direction
• Integrate ambient car sounds for enhanced immersion
• Expand WebSocket integration for full vehicle state management