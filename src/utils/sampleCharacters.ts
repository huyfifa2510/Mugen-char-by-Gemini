import {
  MugenAction,
  MugenCharMeta,
  PalettePreset,
  PoseTransform,
  RigNode,
  SampleCharacterPreset,
  SpriteProcessConfig,
} from '../types/mugen';

export const DEFAULT_PROCESS_CONFIG: SpriteProcessConfig = {
  removeBgMode: 'auto-flood',
  tolerance: 28,
  bgKeyColor: null,
  featherEdge: 1,
  autoCrop: true,
  flipHorizontal: false,
  targetHeight: 200,
  pixelScale: 2,
  colorLimit: 256,
  outlineMode: 'black',
  contrast: 8,
  saturation: 10,
  brightness: 0,
};

export const DEFAULT_CHAR_META: MugenCharMeta = {
  name: 'kurogane_ryu',
  displayName: 'Kurogane Ryu',
  author: 'MUGENForge Studio User',
  versionDate: '04,15,2025',
  mugenVersion: '1.1',
  life: 1000,
  power: 3000,
  attack: 100,
  defence: 100,
  walkFwd: 2.6,
  walkBack: -2.2,
  jumpY: -8.8,
  activePalette: 1,
  specialName: 'Hắc Long Chưởng (236P)',
  comboStyle: 'balanced',
};

export const PALETTE_PRESETS: PalettePreset[] = [
  {
    id: 1,
    name: '1P Default',
    viName: '1P Nguyên Bản',
    badge: 'PAL1.ACT',
    hueShift: 0,
    satMult: 1,
    valMult: 1,
    tintRgb: [255, 255, 255],
    tintMix: 0,
    primaryHex: '#FF3366',
    secondaryHex: '#00E5FF',
  },
  {
    id: 2,
    name: '2P Crimson Rival',
    viName: '2P Huyết Chiến',
    badge: 'PAL2.ACT',
    hueShift: -35,
    satMult: 1.25,
    valMult: 1.05,
    tintRgb: [255, 55, 95],
    tintMix: 0.28,
    primaryHex: '#EF4444',
    secondaryHex: '#F97316',
  },
  {
    id: 3,
    name: '3P Cyber Freeze',
    viName: '3P Băng Điện Tử',
    badge: 'PAL3.ACT',
    hueShift: 155,
    satMult: 1.2,
    valMult: 1.08,
    tintRgb: [0, 229, 255],
    tintMix: 0.26,
    primaryHex: '#00E5FF',
    secondaryHex: '#3B82F6',
  },
  {
    id: 4,
    name: '4P Arcade Gold',
    viName: '4P Hoàng Kim Boss',
    badge: 'PAL4.ACT',
    hueShift: 45,
    satMult: 1.35,
    valMult: 1.12,
    tintRgb: [255, 195, 20],
    tintMix: 0.3,
    primaryHex: '#F59E0B',
    secondaryHex: '#FDE047',
  },
  {
    id: 5,
    name: '5P Shadow Abyss',
    viName: '5P Bóng Đêm Tà Ác',
    badge: 'PAL5.ACT',
    hueShift: 265,
    satMult: 1.15,
    valMult: 0.88,
    tintRgb: [145, 70, 255],
    tintMix: 0.32,
    primaryHex: '#A855F7',
    secondaryHex: '#EC4899',
  },
  {
    id: 6,
    name: '6P Bio Matrix',
    viName: '6P Lục Quang Độc',
    badge: 'PAL6.ACT',
    hueShift: 105,
    satMult: 1.3,
    valMult: 1.05,
    tintRgb: [16, 245, 135],
    tintMix: 0.25,
    primaryHex: '#10B981',
    secondaryHex: '#84CC16',
  },
];

export const DEFAULT_RIG_NODES: RigNode[] = [
  { id: 'head', label: 'Đầu (Head)', shortLabel: 'HEAD', x: 0.50, y: 0.14, color: '#FF3366', parent: 'neck' },
  { id: 'neck', label: 'Cổ / Ngực (Neck)', shortLabel: 'NECK', x: 0.48, y: 0.27, color: '#00E5FF', parent: 'pelvis' },
  { id: 'pelvis', label: 'Trọng Tâm Hông (Root)', shortLabel: 'ROOT', x: 0.48, y: 0.54, color: '#10B981' },
  { id: 'shoulderL', label: 'Vai Trước (Lead Shoulder)', shortLabel: 'SH.F', x: 0.59, y: 0.29, color: '#F59E0B', parent: 'neck' },
  { id: 'handL', label: 'Tay Đấm Trước (Lead Fist)', shortLabel: 'FIST.F', x: 0.77, y: 0.34, color: '#FF3366', parent: 'shoulderL' },
  { id: 'shoulderR', label: 'Vai Sau (Rear Shoulder)', shortLabel: 'SH.B', x: 0.36, y: 0.30, color: '#38BDF8', parent: 'neck' },
  { id: 'handR', label: 'Tay Thủ Sau (Rear Hand)', shortLabel: 'HAND.B', x: 0.25, y: 0.42, color: '#38BDF8', parent: 'shoulderR' },
  { id: 'footL', label: 'Chân Trước (Lead Foot)', shortLabel: 'FOOT.F', x: 0.64, y: 0.92, color: '#F59E0B', parent: 'pelvis' },
  { id: 'footR', label: 'Chân Trụ Sau (Rear Foot)', shortLabel: 'FOOT.B', x: 0.33, y: 0.92, color: '#10B981', parent: 'pelvis' },
];

export function createBasePose(overrides: Partial<PoseTransform> = {}): PoseTransform {
  return {
    torsoLean: 0,
    torsoBobY: 0,
    squashX: 1,
    stretchY: 1,
    headTilt: 0,
    leadArmAngle: 0,
    leadArmStretch: 1,
    rearArmAngle: 0,
    rearArmStretch: 1,
    leadLegAngle: 0,
    leadLegLiftY: 0,
    rearLegAngle: 0,
    vfxType: 'none',
    vfxColor: '#00E5FF',
    ...overrides,
  };
}

export function createDefaultMugenActions(): MugenAction[] {
  return [
    {
      actionId: 0,
      name: 'Idle Stance',
      viName: 'Đứng Thủ (Idle)',
      codeLabel: 'ACT 000',
      commandInput: 'Tự động khi đứng yên',
      loop: true,
      description: 'Tư thế nhịp thở chiến đấu cơ bản, tay thủ nhịp nhàng.',
      frames: [
        {
          id: '0_0',
          group: 0,
          index: 0,
          ticks: 7,
          offsetX: 0,
          offsetY: 0,
          pose: createBasePose({ torsoLean: 1, torsoBobY: 0, leadArmAngle: -4, rearArmAngle: 3 }),
          clsn1: [],
          clsn2: [
            { id: 'c2_0_0_body', type: 'clsn2', left: -28, top: -158, right: 28, bottom: 0 },
            { id: 'c2_0_0_head', type: 'clsn2', left: -18, top: -188, right: 20, bottom: -152 },
          ],
        },
        {
          id: '0_1',
          group: 0,
          index: 1,
          ticks: 7,
          offsetX: 0,
          offsetY: 0,
          pose: createBasePose({
            torsoLean: 3,
            torsoBobY: 3,
            squashX: 1.02,
            stretchY: 0.98,
            leadArmAngle: -10,
            rearArmAngle: 8,
            headTilt: 2,
          }),
          clsn1: [],
          clsn2: [
            { id: 'c2_0_1_body', type: 'clsn2', left: -28, top: -155, right: 28, bottom: 0 },
            { id: 'c2_0_1_head', type: 'clsn2', left: -18, top: -185, right: 20, bottom: -150 },
          ],
        },
        {
          id: '0_2',
          group: 0,
          index: 2,
          ticks: 7,
          offsetX: 0,
          offsetY: 0,
          pose: createBasePose({
            torsoLean: 4,
            torsoBobY: 5,
            squashX: 1.04,
            stretchY: 0.96,
            leadArmAngle: -15,
            rearArmAngle: 12,
            headTilt: 4,
          }),
          clsn1: [],
          clsn2: [
            { id: 'c2_0_2_body', type: 'clsn2', left: -29, top: -153, right: 29, bottom: 0 },
            { id: 'c2_0_2_head', type: 'clsn2', left: -18, top: -182, right: 20, bottom: -148 },
          ],
        },
        {
          id: '0_3',
          group: 0,
          index: 3,
          ticks: 7,
          offsetX: 0,
          offsetY: 0,
          pose: createBasePose({
            torsoLean: 2,
            torsoBobY: 2,
            squashX: 1.01,
            stretchY: 0.99,
            leadArmAngle: -8,
            rearArmAngle: 6,
            headTilt: 1,
          }),
          clsn1: [],
          clsn2: [
            { id: 'c2_0_3_body', type: 'clsn2', left: -28, top: -156, right: 28, bottom: 0 },
            { id: 'c2_0_3_head', type: 'clsn2', left: -18, top: -186, right: 20, bottom: -150 },
          ],
        },
      ],
    },
    {
      actionId: 20,
      name: 'Walk Forward',
      viName: 'Bước Tiến (Walk)',
      codeLabel: 'ACT 020',
      commandInput: 'Giữ → (Forward)',
      loop: true,
      description: 'Chu kỳ bước chân tiến về phía đối thủ trên sàn đấu.',
      frames: [
        {
          id: '20_0',
          group: 20,
          index: 0,
          ticks: 5,
          offsetX: 0,
          offsetY: 0,
          pose: createBasePose({
            torsoLean: 7,
            torsoBobY: 2,
            leadLegAngle: -24,
            leadLegLiftY: -8,
            rearLegAngle: 20,
            leadArmAngle: 14,
            rearArmAngle: -16,
          }),
          clsn1: [],
          clsn2: [{ id: 'c2_20_0', type: 'clsn2', left: -26, top: -184, right: 30, bottom: 0 }],
        },
        {
          id: '20_1',
          group: 20,
          index: 1,
          ticks: 5,
          offsetX: 4,
          offsetY: 0,
          pose: createBasePose({
            torsoLean: 9,
            torsoBobY: 5,
            leadLegAngle: -36,
            leadLegLiftY: -12,
            rearLegAngle: 30,
            leadArmAngle: 22,
            rearArmAngle: -24,
          }),
          clsn1: [],
          clsn2: [{ id: 'c2_20_1', type: 'clsn2', left: -26, top: -182, right: 32, bottom: 0 }],
        },
        {
          id: '20_2',
          group: 20,
          index: 2,
          ticks: 5,
          offsetX: 2,
          offsetY: 0,
          pose: createBasePose({
            torsoLean: 6,
            torsoBobY: 1,
            leadLegAngle: -8,
            leadLegLiftY: -2,
            rearLegAngle: 6,
            leadArmAngle: 4,
            rearArmAngle: -6,
          }),
          clsn1: [],
          clsn2: [{ id: 'c2_20_2', type: 'clsn2', left: -26, top: -185, right: 30, bottom: 0 }],
        },
        {
          id: '20_3',
          group: 20,
          index: 3,
          ticks: 5,
          offsetX: 0,
          offsetY: 0,
          pose: createBasePose({
            torsoLean: 8,
            torsoBobY: 4,
            leadLegAngle: 24,
            leadLegLiftY: -4,
            rearLegAngle: -28,
            leadArmAngle: -18,
            rearArmAngle: 22,
          }),
          clsn1: [],
          clsn2: [{ id: 'c2_20_3', type: 'clsn2', left: -26, top: -183, right: 30, bottom: 0 }],
        },
      ],
    },
    {
      actionId: 40,
      name: 'Jump & Air',
      viName: 'Nhảy Không Trung (Jump)',
      codeLabel: 'ACT 040',
      commandInput: 'Nhấn ↑ (Up)',
      loop: false,
      description: 'Nhún gối lấy đà, bật nhảy cao và co chân trên không.',
      frames: [
        {
          id: '40_0',
          group: 40,
          index: 0,
          ticks: 4,
          offsetX: 0,
          offsetY: 0,
          pose: createBasePose({
            torsoLean: 12,
            torsoBobY: 14,
            squashX: 1.12,
            stretchY: 0.84,
            leadArmAngle: 35,
            rearArmAngle: 30,
            vfxType: 'dust-dash',
          }),
          clsn1: [],
          clsn2: [{ id: 'c2_40_0', type: 'clsn2', left: -30, top: -155, right: 30, bottom: 0 }],
        },
        {
          id: '40_1',
          group: 40,
          index: 1,
          ticks: 8,
          offsetX: 0,
          offsetY: -28,
          pose: createBasePose({
            torsoLean: -6,
            torsoBobY: -18,
            squashX: 0.92,
            stretchY: 1.12,
            leadArmAngle: -45,
            rearArmAngle: -35,
            leadLegAngle: 18,
            rearLegAngle: 25,
          }),
          clsn1: [],
          clsn2: [{ id: 'c2_40_1', type: 'clsn2', left: -26, top: -205, right: 26, bottom: -25 }],
        },
        {
          id: '40_2',
          group: 40,
          index: 2,
          ticks: 12,
          offsetX: 0,
          offsetY: -42,
          pose: createBasePose({
            torsoLean: 8,
            torsoBobY: -24,
            squashX: 1.04,
            stretchY: 0.92,
            leadArmAngle: -25,
            rearArmAngle: 20,
            leadLegAngle: -38,
            leadLegLiftY: -22,
            rearLegAngle: 32,
          }),
          clsn1: [],
          clsn2: [{ id: 'c2_40_2', type: 'clsn2', left: -28, top: -210, right: 30, bottom: -45 }],
        },
        {
          id: '40_3',
          group: 40,
          index: 3,
          ticks: 6,
          offsetX: 0,
          offsetY: -10,
          pose: createBasePose({
            torsoLean: 4,
            torsoBobY: -6,
            squashX: 0.98,
            stretchY: 1.04,
            leadArmAngle: 10,
            rearArmAngle: 15,
            leadLegAngle: -10,
            rearLegAngle: 10,
          }),
          clsn1: [],
          clsn2: [{ id: 'c2_40_3', type: 'clsn2', left: -28, top: -190, right: 28, bottom: -8 }],
        },
      ],
    },
    {
      actionId: 200,
      name: 'Standing Light Punch',
      viName: 'Đấm Thẳng Nhanh (5LP)',
      codeLabel: 'ACT 200',
      commandInput: 'Nhấn X / J (Light Punch)',
      loop: false,
      description: 'Đòn đấm Jab tốc độ cao với khung Hitbox CLSN1 đỏ ở bàn tay trước.',
      frames: [
        {
          id: '200_0',
          group: 200,
          index: 0,
          ticks: 3,
          offsetX: -2,
          offsetY: 0,
          pose: createBasePose({
            torsoLean: -8,
            leadArmAngle: 32,
            leadArmStretch: 0.88,
            rearArmAngle: -15,
            headTilt: -4,
          }),
          clsn1: [],
          clsn2: [{ id: 'c2_200_0', type: 'clsn2', left: -30, top: -184, right: 26, bottom: 0 }],
        },
        {
          id: '200_1',
          group: 200,
          index: 1,
          ticks: 5,
          offsetX: 12,
          offsetY: 0,
          pose: createBasePose({
            torsoLean: 18,
            torsoBobY: 3,
            squashX: 1.06,
            stretchY: 0.97,
            leadArmAngle: -28,
            leadArmStretch: 1.58,
            rearArmAngle: 38,
            leadLegAngle: -18,
            vfxType: 'punch-smear',
            vfxColor: '#00E5FF',
          }),
          clsn1: [
            { id: 'c1_200_1_atk', type: 'clsn1', left: 22, top: -148, right: 98, bottom: -102 },
          ],
          clsn2: [
            { id: 'c2_200_1_body', type: 'clsn2', left: -24, top: -182, right: 42, bottom: 0 },
          ],
        },
        {
          id: '200_2',
          group: 200,
          index: 2,
          ticks: 4,
          offsetX: 8,
          offsetY: 0,
          pose: createBasePose({
            torsoLean: 12,
            torsoBobY: 2,
            leadArmAngle: -20,
            leadArmStretch: 1.32,
            rearArmAngle: 24,
            leadLegAngle: -10,
          }),
          clsn1: [],
          clsn2: [{ id: 'c2_200_2', type: 'clsn2', left: -26, top: -183, right: 38, bottom: 0 }],
        },
        {
          id: '200_3',
          group: 200,
          index: 3,
          ticks: 4,
          offsetX: 2,
          offsetY: 0,
          pose: createBasePose({
            torsoLean: 4,
            leadArmAngle: -6,
            leadArmStretch: 1.05,
            rearArmAngle: 8,
          }),
          clsn1: [],
          clsn2: [{ id: 'c2_200_3', type: 'clsn2', left: -28, top: -184, right: 30, bottom: 0 }],
        },
      ],
    },
    {
      actionId: 210,
      name: 'Standing Heavy Kick',
      viName: 'Đá Vòng Cầu Mạnh (5HK)',
      codeLabel: 'ACT 210',
      commandInput: 'Nhấn B / K (Heavy Kick)',
      loop: false,
      description: 'Đòn đá tạt tầm xa kèm vệt cắt không khí và sát thương lớn.',
      frames: [
        {
          id: '210_0',
          group: 210,
          index: 0,
          ticks: 4,
          offsetX: -4,
          offsetY: 0,
          pose: createBasePose({
            torsoLean: -10,
            torsoBobY: 2,
            leadLegAngle: -32,
            leadLegLiftY: -18,
            leadArmAngle: 20,
            rearArmAngle: -20,
          }),
          clsn1: [],
          clsn2: [{ id: 'c2_210_0', type: 'clsn2', left: -30, top: -184, right: 28, bottom: 0 }],
        },
        {
          id: '210_1',
          group: 210,
          index: 1,
          ticks: 6,
          offsetX: 14,
          offsetY: 0,
          pose: createBasePose({
            torsoLean: -22,
            torsoBobY: -4,
            squashX: 1.05,
            leadLegAngle: -76,
            leadLegLiftY: -36,
            rearLegAngle: 12,
            leadArmAngle: 45,
            rearArmAngle: -38,
            vfxType: 'kick-arc',
            vfxColor: '#FF3366',
          }),
          clsn1: [
            { id: 'c1_210_1_kick', type: 'clsn1', left: 18, top: -152, right: 112, bottom: -68 },
          ],
          clsn2: [
            { id: 'c2_210_1_body', type: 'clsn2', left: -28, top: -184, right: 44, bottom: 0 },
          ],
        },
        {
          id: '210_2',
          group: 210,
          index: 2,
          ticks: 5,
          offsetX: 8,
          offsetY: 0,
          pose: createBasePose({
            torsoLean: -12,
            leadLegAngle: -45,
            leadLegLiftY: -20,
            leadArmAngle: 25,
            rearArmAngle: -18,
          }),
          clsn1: [],
          clsn2: [{ id: 'c2_210_2', type: 'clsn2', left: -28, top: -184, right: 36, bottom: 0 }],
        },
        {
          id: '210_3',
          group: 210,
          index: 3,
          ticks: 5,
          offsetX: 2,
          offsetY: 0,
          pose: createBasePose({
            torsoLean: -2,
            leadLegAngle: -10,
            leadLegLiftY: -4,
          }),
          clsn1: [],
          clsn2: [{ id: 'c2_210_3', type: 'clsn2', left: -28, top: -184, right: 30, bottom: 0 }],
        },
      ],
    },
    {
      actionId: 400,
      name: 'Crouch Sweep Attack',
      viName: 'Đòn Ngồi Quét Chân (2LK)',
      codeLabel: 'ACT 400',
      commandInput: 'Giữ ↓ + K (Crouch Kick)',
      loop: false,
      description: 'Hạ thấp Hurtbox cơ thể và tung cú đá quét tầm thấp phá thủ đứng.',
      frames: [
        {
          id: '400_0',
          group: 400,
          index: 0,
          ticks: 4,
          offsetX: 0,
          offsetY: 0,
          pose: createBasePose({
            torsoLean: 14,
            torsoBobY: 22,
            squashX: 1.12,
            stretchY: 0.78,
            leadArmAngle: 18,
            rearArmAngle: 14,
          }),
          clsn1: [],
          clsn2: [{ id: 'c2_400_0', type: 'clsn2', left: -30, top: -132, right: 30, bottom: 0 }],
        },
        {
          id: '400_1',
          group: 400,
          index: 1,
          ticks: 6,
          offsetX: 12,
          offsetY: 0,
          pose: createBasePose({
            torsoLean: 24,
            torsoBobY: 26,
            squashX: 1.18,
            stretchY: 0.75,
            leadLegAngle: -62,
            leadLegLiftY: 8,
            leadArmAngle: 35,
            vfxType: 'kick-arc',
            vfxColor: '#00E5FF',
          }),
          clsn1: [
            { id: 'c1_400_1_low', type: 'clsn1', left: 16, top: -58, right: 104, bottom: -4 },
          ],
          clsn2: [
            { id: 'c2_400_1_body', type: 'clsn2', left: -28, top: -126, right: 44, bottom: 0 },
          ],
        },
        {
          id: '400_2',
          group: 400,
          index: 2,
          ticks: 5,
          offsetX: 4,
          offsetY: 0,
          pose: createBasePose({
            torsoLean: 12,
            torsoBobY: 20,
            squashX: 1.1,
            stretchY: 0.8,
            leadLegAngle: -18,
          }),
          clsn1: [],
          clsn2: [{ id: 'c2_400_2', type: 'clsn2', left: -30, top: -132, right: 32, bottom: 0 }],
        },
      ],
    },
    {
      actionId: 1000,
      name: 'Special: Ki Blast Wave',
      viName: 'Tuyệt Chiêu Chưởng Khí (236P)',
      codeLabel: 'ACT 1000',
      commandInput: '↓ ↘ → + P hoặc Nhấn L',
      loop: false,
      description: 'Tụ nội lực hai tay và phóng luồng sóng xung kích tầm xa chuẩn MUGEN Special.',
      frames: [
        {
          id: '1000_0',
          group: 1000,
          index: 0,
          ticks: 5,
          offsetX: -8,
          offsetY: 0,
          pose: createBasePose({
            torsoLean: -14,
            torsoBobY: 6,
            squashX: 1.06,
            stretchY: 0.94,
            leadArmAngle: 52,
            leadArmStretch: 0.85,
            rearArmAngle: 42,
            vfxType: 'ki-charge',
            vfxColor: '#00E5FF',
          }),
          clsn1: [],
          clsn2: [{ id: 'c2_1000_0', type: 'clsn2', left: -32, top: -180, right: 26, bottom: 0 }],
        },
        {
          id: '1000_1',
          group: 1000,
          index: 1,
          ticks: 5,
          offsetX: -12,
          offsetY: 0,
          pose: createBasePose({
            torsoLean: -18,
            torsoBobY: 10,
            squashX: 1.1,
            stretchY: 0.9,
            leadArmAngle: 64,
            leadArmStretch: 0.82,
            rearArmAngle: 55,
            vfxType: 'ki-charge',
            vfxColor: '#FF3366',
          }),
          clsn1: [],
          clsn2: [{ id: 'c2_1000_1', type: 'clsn2', left: -34, top: -176, right: 24, bottom: 0 }],
        },
        {
          id: '1000_2',
          group: 1000,
          index: 2,
          ticks: 8,
          offsetX: 18,
          offsetY: 0,
          pose: createBasePose({
            torsoLean: 26,
            torsoBobY: 5,
            squashX: 1.08,
            stretchY: 0.95,
            leadArmAngle: -32,
            leadArmStretch: 1.65,
            rearArmAngle: -28,
            rearArmStretch: 1.45,
            leadLegAngle: -26,
            vfxType: 'ki-wave',
            vfxColor: '#00E5FF',
          }),
          clsn1: [
            { id: 'c1_1000_2_wave', type: 'clsn1', left: 26, top: -162, right: 142, bottom: -78 },
          ],
          clsn2: [
            { id: 'c2_1000_2_body', type: 'clsn2', left: -24, top: -180, right: 44, bottom: 0 },
          ],
        },
        {
          id: '1000_3',
          group: 1000,
          index: 3,
          ticks: 6,
          offsetX: 14,
          offsetY: 0,
          pose: createBasePose({
            torsoLean: 20,
            torsoBobY: 4,
            leadArmAngle: -25,
            leadArmStretch: 1.45,
            rearArmAngle: -20,
            rearArmStretch: 1.25,
            vfxType: 'ki-wave',
            vfxColor: '#FF3366',
          }),
          clsn1: [
            { id: 'c1_1000_3_wave', type: 'clsn1', left: 45, top: -156, right: 158, bottom: -84 },
          ],
          clsn2: [{ id: 'c2_1000_3', type: 'clsn2', left: -24, top: -182, right: 40, bottom: 0 }],
        },
        {
          id: '1000_4',
          group: 1000,
          index: 4,
          ticks: 6,
          offsetX: 4,
          offsetY: 0,
          pose: createBasePose({
            torsoLean: 8,
            leadArmAngle: -10,
            leadArmStretch: 1.1,
            rearArmAngle: 5,
          }),
          clsn1: [],
          clsn2: [{ id: 'c2_1000_4', type: 'clsn2', left: -28, top: -184, right: 30, bottom: 0 }],
        },
      ],
    },
    {
      actionId: 5000,
      name: 'Stand Hit / Hurt',
      viName: 'Trúng Đòn (Get Hit)',
      codeLabel: 'ACT 5000',
      commandInput: 'Khi bị đối phương đánh trúng',
      loop: false,
      description: 'Hoạt ảnh giật lùi khi nhận sát thương từ đòn đánh của đối thủ.',
      frames: [
        {
          id: '5000_0',
          group: 5000,
          index: 0,
          ticks: 5,
          offsetX: -10,
          offsetY: 0,
          pose: createBasePose({
            torsoLean: -20,
            torsoBobY: 4,
            headTilt: -22,
            leadArmAngle: -55,
            rearArmAngle: 45,
            vfxType: 'hit-flash',
            vfxColor: '#F59E0B',
          }),
          clsn1: [],
          clsn2: [{ id: 'c2_5000_0', type: 'clsn2', left: -38, top: -182, right: 22, bottom: 0 }],
        },
        {
          id: '5000_1',
          group: 5000,
          index: 1,
          ticks: 7,
          offsetX: -18,
          offsetY: 0,
          pose: createBasePose({
            torsoLean: -28,
            torsoBobY: 8,
            squashX: 0.94,
            stretchY: 1.04,
            headTilt: -28,
            leadArmAngle: -70,
            rearArmAngle: 60,
            leadLegAngle: 20,
          }),
          clsn1: [],
          clsn2: [{ id: 'c2_5000_1', type: 'clsn2', left: -44, top: -178, right: 18, bottom: 0 }],
        },
        {
          id: '5000_2',
          group: 5000,
          index: 2,
          ticks: 6,
          offsetX: -8,
          offsetY: 0,
          pose: createBasePose({
            torsoLean: -12,
            torsoBobY: 3,
            headTilt: -10,
            leadArmAngle: -25,
            rearArmAngle: 20,
          }),
          clsn1: [],
          clsn2: [{ id: 'c2_5000_2', type: 'clsn2', left: -32, top: -182, right: 26, bottom: 0 }],
        },
      ],
    },
  ];
}

export const SAMPLE_CHARACTERS: SampleCharacterPreset[] = [
  {
    id: 'kurogane_ryu',
    name: 'Kurogane Ryu',
    title: 'Võ Sĩ Karate Đường Phố',
    styleTag: 'Shoto / Cân Bằng',
    accentColor: '#FF3366',
    secondaryColor: '#00E5FF',
    defaultMeta: {
      name: 'kurogane_ryu',
      displayName: 'Kurogane Ryu',
      specialName: 'Hắc Long Chưởng (236P)',
      life: 1000,
      attack: 105,
      defence: 100,
      comboStyle: 'balanced',
    },
  },
  {
    id: 'akatsuki_rin',
    name: 'Akatsuki Rin',
    title: 'Kunoichi Ảnh Vũ',
    styleTag: 'Rushdown / Tốc Độ',
    accentColor: '#00E5FF',
    secondaryColor: '#A855F7',
    defaultMeta: {
      name: 'akatsuki_rin',
      displayName: 'Akatsuki Rin',
      specialName: 'Nguyệt Ảnh Trảm (236P)',
      life: 920,
      attack: 112,
      defence: 92,
      walkFwd: 3.2,
      walkBack: -2.8,
      comboStyle: 'rushdown',
    },
  },
  {
    id: 'valkyrie_titan',
    name: 'Valkyrie MK-IV',
    title: 'Chiến Giáp Hạng Nặng',
    styleTag: 'Powerhouse / Giáp Dày',
    accentColor: '#F59E0B',
    secondaryColor: '#10B981',
    defaultMeta: {
      name: 'valkyrie_mk4',
      displayName: 'Valkyrie MK-IV',
      specialName: 'Pháo Ion Cực Quang (236P)',
      life: 1200,
      attack: 120,
      defence: 115,
      walkFwd: 2.1,
      walkBack: -1.8,
      comboStyle: 'powerhouse',
    },
  },
];

/**
 * Generates a high-detail 2D fighting game character illustration on a solid studio background
 * so that the user can immediately see how a single static image is background-stripped,
 * quantized, rigged, and animated into a complete MUGEN character!
 */
export function generateSampleCharacterDataUrl(presetId: string): string {
  const canvas = document.createElement('canvas');
  canvas.width = 360;
  canvas.height = 420;
  const ctx = canvas.getContext('2d')!;

  // Studio backdrop (so user can also see Smart Background Removal working or toggle it)
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.save();
  ctx.translate(180, 210);

  if (presetId === 'kurogane_ryu') {
    // Draw Martial Artist Fighter (Street Fighter / KOF inspired silhouette)
    // Flowing red headband tail (rear)
    ctx.fillStyle = '#E11D48';
    ctx.beginPath();
    ctx.moveTo(-25, -145);
    ctx.quadraticCurveTo(-78, -155, -96, -125);
    ctx.quadraticCurveTo(-68, -122, -22, -135);
    ctx.fill();

    // Rear Leg (Dark Slate Gi Pants)
    ctx.fillStyle = '#1E2436';
    ctx.beginPath();
    ctx.moveTo(-18, 25);
    ctx.lineTo(-56, 128);
    ctx.lineTo(-22, 134);
    ctx.lineTo(6, 38);
    ctx.closePath();
    ctx.fill();

    // Rear Foot & Ankle Wrap
    ctx.fillStyle = '#FDBA74';
    ctx.fillRect(-62, 142, 38, 16);
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(-54, 126, 28, 18);

    // Lead Leg (Forward stance)
    ctx.fillStyle = '#2B354F';
    ctx.beginPath();
    ctx.moveTo(8, 22);
    ctx.lineTo(54, 128);
    ctx.lineTo(20, 135);
    ctx.lineTo(-14, 38);
    ctx.closePath();
    ctx.fill();

    // Lead Foot & Wrap
    ctx.fillStyle = '#FDBA74';
    ctx.fillRect(22, 142, 42, 16);
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(24, 126, 28, 18);

    // Rear Arm (Guard position)
    ctx.fillStyle = '#FDBA74';
    ctx.beginPath();
    ctx.roundRect(-72, -82, 34, 54, 14);
    ctx.fill();
    // Rear Red Fighting Glove
    ctx.fillStyle = '#E11D48';
    ctx.beginPath();
    ctx.arc(-62, -46, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FB7185';
    ctx.beginPath();
    ctx.arc(-65, -50, 9, 0, Math.PI * 2);
    ctx.fill();

    // Torso (Sleeveless Martial Arts Gi - White/Silver with dark inner chest)
    ctx.fillStyle = '#FDBA74'; // Muscular chest
    ctx.beginPath();
    ctx.roundRect(-36, -104, 74, 88, 16);
    ctx.fill();

    // Gi Vest Panels
    ctx.fillStyle = '#F1F5F9';
    ctx.beginPath();
    ctx.moveTo(-42, -102);
    ctx.lineTo(-8, -30);
    ctx.lineTo(-8, 36);
    ctx.lineTo(-48, 32);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#E2E8F0';
    ctx.beginPath();
    ctx.moveTo(40, -102);
    ctx.lineTo(2, -30);
    ctx.lineTo(14, 36);
    ctx.lineTo(48, 30);
    ctx.closePath();
    ctx.fill();

    // Gi Collar Trim (Crimson & Cyan accent)
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-32, -102);
    ctx.lineTo(0, -35);
    ctx.lineTo(30, -102);
    ctx.stroke();

    // Black Belt with flowing sash
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(-45, 6, 92, 18);
    ctx.fillStyle = '#FF3366';
    ctx.fillRect(-45, 11, 92, 5);
    // Belt tails
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.moveTo(10, 18);
    ctx.lineTo(32, 68);
    ctx.lineTo(16, 72);
    ctx.lineTo(-2, 22);
    ctx.fill();

    // Head & Neck
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(-14, -124, 28, 24);
    ctx.fillStyle = '#FDBA74';
    ctx.beginPath();
    ctx.roundRect(-26, -168, 52, 50, 18);
    ctx.fill();

    // Fierce Eyes & Brow
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(2, -146, 14, 5);
    ctx.fillRect(-14, -146, 10, 5);
    ctx.fillStyle = '#00E5FF';
    ctx.fillRect(6, -143, 6, 4);

    // Spiky Anime Fighter Hair
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.moveTo(-32, -152);
    ctx.lineTo(-42, -178);
    ctx.lineTo(-18, -172);
    ctx.lineTo(-10, -195);
    ctx.lineTo(8, -176);
    ctx.lineTo(28, -192);
    ctx.lineTo(26, -168);
    ctx.lineTo(42, -162);
    ctx.lineTo(26, -148);
    ctx.closePath();
    ctx.fill();

    // Crimson Headband
    ctx.fillStyle = '#FF3366';
    ctx.fillRect(-27, -160, 55, 11);

    // Lead Arm & Forward Charging Fist (Right side of image = facing right)
    ctx.fillStyle = '#FDBA74';
    ctx.beginPath();
    ctx.moveTo(24, -88);
    ctx.lineTo(78, -68);
    ctx.lineTo(72, -38);
    ctx.lineTo(20, -56);
    ctx.closePath();
    ctx.fill();

    // Lead Fighting Glove with Ki Glow
    ctx.fillStyle = '#FF3366';
    ctx.beginPath();
    ctx.arc(82, -56, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFE4E6';
    ctx.beginPath();
    ctx.arc(88, -62, 9, 0, Math.PI * 2);
    ctx.fill();
    // Golden Wristband
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(52, -70, 14, 28);
  } else if (presetId === 'akatsuki_rin') {
    // Cyber Ninja Kunoichi Fighter
    // Long Flowing Cyan Scarf
    ctx.fillStyle = '#06B6D4';
    ctx.beginPath();
    ctx.moveTo(-18, -112);
    ctx.quadraticCurveTo(-85, -130, -108, -75);
    ctx.quadraticCurveTo(-70, -65, -20, -95);
    ctx.fill();

    // Rear Leg
    ctx.fillStyle = '#1E1B4B';
    ctx.beginPath();
    ctx.moveTo(-15, 22);
    ctx.lineTo(-52, 136);
    ctx.lineTo(-24, 142);
    ctx.lineTo(6, 32);
    ctx.fill();
    // Shin Guard
    ctx.fillStyle = '#00E5FF';
    ctx.fillRect(-48, 95, 18, 42);

    // Lead Leg
    ctx.fillStyle = '#312E81';
    ctx.beginPath();
    ctx.moveTo(10, 20);
    ctx.lineTo(52, 136);
    ctx.lineTo(24, 142);
    ctx.lineTo(-8, 32);
    ctx.fill();
    ctx.fillStyle = '#FF3366';
    ctx.fillRect(28, 95, 18, 42);

    // Ninja Boots
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(-58, 138, 36, 18);
    ctx.fillRect(24, 138, 40, 18);

    // Torso Armor Suit
    ctx.fillStyle = '#1E1B4B';
    ctx.beginPath();
    ctx.roundRect(-32, -102, 64, 128, 18);
    ctx.fill();

    // Neon Cyber Chest Core
    ctx.fillStyle = '#00E5FF';
    ctx.beginPath();
    ctx.moveTo(0, -82);
    ctx.lineTo(18, -58);
    ctx.lineTo(0, -34);
    ctx.lineTo(-18, -58);
    ctx.closePath();
    ctx.fill();

    // Sash & Kunai Holster
    ctx.fillStyle = '#FF3366';
    ctx.fillRect(-35, 4, 70, 14);

    // Head & Masked Face
    ctx.fillStyle = '#FDE68A';
    ctx.beginPath();
    ctx.roundRect(-24, -162, 48, 46, 16);
    ctx.fill();
    // Ninja Mask
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(-24, -138, 48, 24);
    // Glowing Violet Eyes
    ctx.fillStyle = '#F43F5E';
    ctx.fillRect(4, -148, 12, 5);
    ctx.fillRect(-12, -148, 10, 5);

    // High Ponytail Hair (Silver/Violet)
    ctx.fillStyle = '#C084FC';
    ctx.beginPath();
    ctx.moveTo(-28, -155);
    ctx.lineTo(0, -196);
    ctx.lineTo(32, -155);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-32, -172, 24, 0, Math.PI * 2);
    ctx.fill();

    // Lead Arm holding Short Plasma Wakizashi / Kunai
    ctx.fillStyle = '#312E81';
    ctx.beginPath();
    ctx.moveTo(22, -88);
    ctx.lineTo(74, -64);
    ctx.lineTo(68, -42);
    ctx.lineTo(18, -62);
    ctx.fill();

    // Glowing Energy Blade in Lead Hand
    ctx.fillStyle = '#00E5FF';
    ctx.beginPath();
    ctx.moveTo(70, -54);
    ctx.lineTo(118, -88);
    ctx.lineTo(106, -42);
    ctx.closePath();
    ctx.fill();
  } else {
    // Valkyrie MK-IV Heavy Mecha Fighter
    // Jetpack Wings
    ctx.fillStyle = '#D97706';
    ctx.beginPath();
    ctx.moveTo(-25, -95);
    ctx.lineTo(-98, -145);
    ctx.lineTo(-82, -55);
    ctx.closePath();
    ctx.fill();

    // Rear Heavy Mecha Leg
    ctx.fillStyle = '#334155';
    ctx.fillRect(-58, 28, 38, 125);
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(-64, 134, 48, 22);

    // Lead Heavy Mecha Leg
    ctx.fillStyle = '#475569';
    ctx.fillRect(18, 28, 42, 125);
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(16, 134, 52, 22);

    // Heavy Armored Chest
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.roundRect(-52, -112, 104, 118, 16);
    ctx.fill();

    ctx.fillStyle = '#0F172A';
    ctx.fillRect(-34, -88, 68, 68);

    // Emerald Reactor Core
    ctx.fillStyle = '#10B981';
    ctx.beginPath();
    ctx.arc(0, -54, 20, 0, Math.PI * 2);
    ctx.fill();

    // Mecha Helmet & Visor
    ctx.fillStyle = '#E2E8F0';
    ctx.beginPath();
    ctx.roundRect(-30, -168, 60, 52, 12);
    ctx.fill();
    ctx.fillStyle = '#10B981';
    ctx.fillRect(-20, -150, 44, 14);
    // V-Fin Antenna
    ctx.fillStyle = '#FF3366';
    ctx.beginPath();
    ctx.moveTo(0, -158);
    ctx.lineTo(-38, -194);
    ctx.lineTo(-14, -168);
    ctx.lineTo(14, -168);
    ctx.lineTo(38, -194);
    ctx.closePath();
    ctx.fill();

    // Giant Lead Gauntlet Cannon
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.roundRect(36, -86, 68, 46, 12);
    ctx.fill();
    ctx.fillStyle = '#10B981';
    ctx.fillRect(88, -78, 18, 30);
  }

  ctx.restore();
  return canvas.toDataURL('image/png');
}
