// Shapes shared by more than one module.
import type * as THREE from 'three'

export type Rect = [x0: number, z0: number, x1: number, z1: number]
export type Outline = number[][] // a list of [x, z] or [x, y] points

// ---------- companies
/** What a building may do to the rest of the valley when it is clicked. */
export interface Ctx {
  burst(g: THREE.Object3D, x: number, y: number, z: number, n: number, colors: string[], power?: number): void
  riff(): void; honk(): void; ring(): void; whoosh(): void; airdrop(): void
}
export interface Building {
  group: THREE.Group; tick(dt: number, t: number): void; act(): void
  level?: number; name?(t: string): void // only the visitor's own startup has these
}
export interface Company { id: string; name: string; year: number; make: (ctx: Ctx) => Building; h: number; line: string; verb: string; status: string }

// ---------- layout.ts
export type PlotSize = 4 | 2 | 1 | .5
export interface District { name: string; sub?: string; tint: string; ids: string[]; signs: number[][] }
export interface Plot { id: string; value: number; plot: PlotSize; x: number; z: number; w: number; d: number; s: number; at: number[]; district: District; label: string }
export interface Land {
  rect(g: number): number[]; goal(n: number): number; need(...b: number[]): number; pose(g: number): number[]
  level(g: number): number; owned(g: number): number; regions: number[][]; top: number
}

// ---------- history.ts
export interface Past { value(d: number): number; land(d: number): number; rough(d: number): boolean }

// ---------- a company standing in the valley
export interface Yard { group: THREE.Group; tick(t: number): void; grow(u: number): void }
export interface Firm extends Omit<Company, 'make'> {
  make: Company['make']; tick(dt: number, t: number): void; act(): void
  top: number; p: Plot; o: Building; group: THREE.Group; spot: THREE.Vector3; hit: THREE.Mesh; tall: number; land: Land; yard: Yard; body: THREE.Group; past: Past
  t: number; u: number; goal: number; rect: number[]; s: number; v: number; on: boolean; hop: number; found: boolean
}
