import React, { useState, Suspense, useRef, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { Loader } from '@react-three/drei';
import * as THREE from 'three';
import Scene from './components/Scene';
import UI from './components/UI';
import GestureController from './components/GestureController';
import { TreeState, MemoryPhoto } from './types';

const App: React.FC = () => {
  const [treeState, setTreeState] = useState<TreeState>(TreeState.TREE);
  const [memories, setMemories] = useState<MemoryPhoto[]>([]);
  const [rotationOffset, setRotationOffset] = useState<{x: number, y: number}>({x: 0, y: 0});
  const [focusedMemoryId, setFocusedMemoryId] = useState<string | null>(null);

  const handleAddMemory = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.src = e.target?.result as string;
      img.onload = () => {
        const texture = new THREE.Texture(img);
        texture.needsUpdate = true;
        texture.colorSpace = THREE.SRGBColorSpace;
        
        // Calculate a position for the memory on the tree surface
        // We put memories in the "prime" viewing zone
        const hNorm = 0.3 + Math.random() * 0.4; // Middle of tree
        const y = hNorm * 12;
        const radius = (1 - hNorm) * 4.5 * 1.1; // Slightly protruding
        const angle = Math.random() * Math.PI * 2;
        
        const target = new THREE.Vector3(
          Math.cos(angle) * radius,
          y,
          Math.sin(angle) * radius
        );

        const chaos = new THREE.Vector3(
          (Math.random() - 0.5) * 30,
          (Math.random() - 0.5) * 30,
          (Math.random() - 0.5) * 30
        );

        const newMemory: MemoryPhoto = {
          id: Math.random().toString(36).substr(2, 9),
          texture,
          positionData: {
            target,
            chaos,
            rotation: new THREE.Euler(0, -angle, 0), // Face outwards
            speed: 1
          }
        };

        setMemories(prev => [...prev, newMemory]);
        
        // Auto switch to tree if we add a photo
        if (treeState !== TreeState.TREE) setTreeState(TreeState.TREE);
      };
    };
    reader.readAsDataURL(file);
  };

  const handleGesture = (gesture: string, x: number, y: number) => {
    // Map gestures to states
    // Invert X for natural feel (hand moves right, scene rotates right)
    setRotationOffset({ x: (x - 0.5) * 2, y: (y - 0.5) * 2 });

    // State Logic
    if (gesture === 'Open_Palm' && treeState !== TreeState.SCATTER) {
      setTreeState(TreeState.SCATTER);
    } else if ((gesture === 'Closed_Fist' || gesture === 'Thumb_Up') && treeState !== TreeState.TREE) {
      setTreeState(TreeState.TREE);
      setFocusedMemoryId(null);
    } else if (gesture === 'Pinched' && treeState !== TreeState.FOCUS && memories.length > 0) {
      // Pick random memory to focus
      const randomIdx = Math.floor(Math.random() * memories.length);
      setFocusedMemoryId(memories[randomIdx].id);
      setTreeState(TreeState.FOCUS);
    }
  };

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 4, 25], fov: 45 }}
        gl={{ antialias: false, stencil: false, depth: true, toneMapping: THREE.ReinhardToneMapping, toneMappingExposure: 1.5 }}
      >
        <Suspense fallback={null}>
          <Scene 
            treeState={treeState} 
            memories={memories} 
            rotationOffset={rotationOffset}
            focusedMemoryId={focusedMemoryId}
          />
        </Suspense>
      </Canvas>
      
      <Loader 
        containerStyles={{ background: '#000000' }} 
        innerStyles={{ background: '#FFD700', height: '1px' }}
        barStyles={{ background: '#FFD700', height: '1px' }}
        dataStyles={{ color: '#FFD700', fontFamily: 'Cinzel', fontSize: '1.2rem', textTransform: 'uppercase', letterSpacing: '0.2em' }}
        initialState={(active) => active}
      />
      
      <UI 
        currentState={treeState} 
        onAddMemory={handleAddMemory}
        memoriesCount={memories.length}
      />

      <GestureController onGesture={handleGesture} />
    </div>
  );
};

export default App;