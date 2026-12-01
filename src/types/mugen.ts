export type PipelineStep = 'import' | 'rig' | 'hitbox' | 'export';

export type RemoveBgMode = 'auto-flood' | 'chroma-global' | 'none';
export type OutlineMode = 'none' | 'black' | 'dark-adaptive' | 'cyan-neon' | 'crimson-aura';

export interface SpriteProcessConfig {
  removeBgMode: RemoveBgMode;
  tolerance: number; // 0..100
  bgKeyColor: string | null; // null = auto detect from corners
  featherEdge: number; // 0..3
  autoCrop: boolean;
  flipHorizontal: boolean;
  targetHeight: number; // e.g., 140, 180, 220, 260
  pixelScale: 1 | 2 | 3 | 4;
  colorLimit: 256 | 64 | 32 | 16;
  outlineMode: OutlineMode;
  contrast: number; // -40..+40
  saturation: number; // -40..+40
  brightness: number; // -30..+30
}

export type RigNodeId =
  | 'head'
  | 'neck'
  | 'pelvis'
  | 'shoulderL'
  | 'handL'
  | 'shoulderR'
  | 'handR'
  | 'footL'
  | 'footR';

export interface RigNode {
  id: RigNodeId;
  label: string;
  shortLabel: string;
  x: number; // 0..1 normalized within sprite width
  y: number; // 0..1 normalized within sprite height
  color: string;
  parent?: RigNodeId;
}

export type VfxType =
  | 'none'
  | 'punch-smear'
  | 'kick-arc'
  | 'ki-charge'
  | 'ki-wave'
  | 'hit-flash'
  | 'dust-dash';

export interface PoseTransform {
  torsoLean: number; // degrees -35..+45
  torsoBobY: number; // pixels -40..+30
  squashX: number; // 0.75..1.25
  stretchY: number; // 0.70..1.25
  headTilt: number; // degrees -30..+30
  leadArmAngle: number; // degrees -110..+110
  leadArmStretch: number; // 0.8..1.85
  rearArmAngle: number; // degrees -110..+110
  rearArmStretch: number; // 0.8..1.65
  leadLegAngle: number; // degrees -85..+85
  leadLegLiftY: number; // pixels -45..+20
  rearLegAngle: number; // degrees -85..+85
  vfxType: VfxType;
  vfxColor: string;
}

export interface ClsnBox {
  id: string;
  type: 'clsn1' | 'clsn2'; // clsn1 = red attack hitbox, clsn2 = blue body hurtbox
  left: number; // relative to axis 0,0 (usually negative to positive)
  top: number; // relative to axis 0,0 (negative is UP above ground)
  right: number;
  bottom: number;
}

export interface MugenFrame {
  id: string;
  group: number;
  index: number;
  ticks: number; // MUGEN game ticks (1/60s each, -1 = infinite)
  offsetX: number; // X shift from (0,0) axis
  offsetY: number; // Y shift from (0,0) ground
  pose: PoseTransform;
  clsn1: ClsnBox[];
  clsn2: ClsnBox[];
  customFrameDataUrl?: string; // Optional user-overridden frame image
}

export interface MugenAction {
  actionId: number;
  name: string;
  viName: string;
  codeLabel: string;
  commandInput: string;
  loop: boolean;
  description: string;
  frames: MugenFrame[];
}

export interface MugenCharMeta {
  name: string;
  displayName: string;
  author: string;
  versionDate: string;
  mugenVersion: '1.0' | '1.1' | 'Ikemen GO';
  life: number;
  power: number;
  attack: number;
  defence: number;
  walkFwd: number;
  walkBack: number;
  jumpY: number;
  activePalette: number;
  specialName: string;
  comboStyle: 'balanced' | 'rushdown' | 'powerhouse' | 'zoner';
}

export interface PalettePreset {
  id: number;
  name: string;
  viName: string;
  badge: string;
  hueShift: number; // degrees
  satMult: number;
  valMult: number;
  tintRgb: [number, number, number];
  tintMix: number; // 0..1
  primaryHex: string;
  secondaryHex: string;
}

export interface SampleCharacterPreset {
  id: string;
  name: string;
  title: string;
  styleTag: string;
  accentColor: string;
  secondaryColor: string;
  defaultMeta: Partial<MugenCharMeta>;
}
