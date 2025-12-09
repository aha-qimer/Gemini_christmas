import * as THREE from 'three';

export enum TreeState {
  TREE = 'TREE',
  SCATTER = 'SCATTER',
  FOCUS = 'FOCUS'
}

export interface DualPosition {
  chaos: THREE.Vector3;
  target: THREE.Vector3;
  rotation: THREE.Euler;
  speed: number;
}

export interface MemoryPhoto {
  id: string;
  texture: THREE.Texture;
  positionData: DualPosition;
}

export type HandGesture = 'None' | 'Open_Palm' | 'Closed_Fist' | 'Victory' | 'Thumb_Up' | 'Pointing_Up' | 'Pinched';
