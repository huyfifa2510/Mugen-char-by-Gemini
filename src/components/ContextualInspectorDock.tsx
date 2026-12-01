import React, { useState } from 'react';
import {
  ClsnBox,
  MugenAction,
  MugenCharMeta,
  MugenFrame,
  OutlineMode,
  PalettePreset,
  PipelineStep,
  PoseTransform,
  RemoveBgMode,
  RigNode,
  SpriteProcessConfig,
  VfxType,
} from '../types/mugen';
import {
  generateAirContent,
  generateCmdContent,
  generateCnsContent,
  generateDefContent,
} from '../utils/mugenExporter';
import {
  ArrowRight,
  Bone,
  Check,
  Code2,
  Copy,
  Download,
  FileArchive,
  FlipHorizontal,
  Grid,
  Plus,
  RotateCcw,
  Shield,
  Sliders,
  Sparkles,
  Swords,
  Trash2,
  Wand2,
} from 'lucide-react';

interface ContextualInspectorDockProps {
  activeStep: PipelineStep;
  onSelectStep: (step: PipelineStep) => void;
  processConfig: SpriteProcessConfig;
  autoDetectedBgHex: string;
  onUpdateProcessConfig: (partial: Partial<SpriteProcessConfig>) => void;
  onResetProcessConfig: () => void;
  rigNodes: RigNode[];
  onAutoFitRig: () => void;
  onRegenerateAllAnimations: () => void;
  currentAction: MugenAction;
  currentFrame: MugenFrame;
  onUpdateCurrentFrame: (updater: (f: MugenFrame) => MugenFrame) => void;
  onAutoGenerateHurtboxesAll: () => void;
  charMeta: MugenCharMeta;
  onUpdateCharMeta: (partial: Partial<MugenCharMeta>) => void;
  allActions: MugenAction[];
  activePalette: PalettePreset;
  onExportFullZip: () => void;
  onExportSpriteSheetPng: () => void;
  onExportSffOnly: () => void;
  isExporting: boolean;
}

export const ContextualInspectorDock: React.FC<ContextualInspectorDockProps> = ({
  activeStep,
  onSelectStep,
  processConfig,
  autoDetectedBgHex,
  onUpdateProcessConfig,
  onResetProcessConfig,
  onAutoFitRig,
  onRegenerateAllAnimations,
  currentAction,
  currentFrame,
  onUpdateCurrentFrame,
  onAutoGenerateHurtboxesAll,
  charMeta,
  onUpdateCharMeta,
  allActions,
  onExportFullZip,
  onExportSpriteSheetPng,
  onExportSffOnly,
  isExporting,
}) => {
  const [codeTab, setCodeTab] = useState<'def' | 'air' | 'cns' | 'cmd'>('def');
  const [copiedCode, setCopiedCode] = useState(false);

  const updatePose = (partial: Partial<PoseTransform>) => {
    onUpdateCurrentFrame((f) => ({
      ...f,
      pose: { ...f.pose, ...partial },
    }));
  };

  const getPreviewCodeText = () => {
    if (codeTab === 'def') return generateDefContent(charMeta);
    if (codeTab === 'air') return generateAirContent(charMeta, allActions);
    if (codeTab === 'cns') return generateCnsContent(charMeta);
    return generateCmdContent(charMeta);
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(getPreviewCodeText());
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1800);
  };

  return (
    <aside className="w-[338px] h-full bg-[#131722] border-l border-[#262F42] flex flex-col shrink-0 overflow-hidden">
      {/* STEP 1: IMPORT, BACKGROUND REMOVAL & PIXEL QUANTIZATION */}
      {activeStep === 'import' && (
        <div className="flex-1 overflow-y-auto p-3.5 space-y-4">
          <div className="flex items-center justify-between border-b border-[#262F42] pb-2.5">
            <div>
              <h2 className="font-display font-bold text-sm uppercase tracking-wider text-[#F3F6FA] flex items-center gap-1.5">
                <Wand2 className="w-4 h-4 text-[#00E5FF]" />
                1. Tách Nền & Chuẩn Hóa Sprite
              </h2>
              <p className="text-[11px] text-[#94A3B8] mt-0.5">
                Biến bức ảnh bất kỳ thành Sprite 256 màu sắc nét
              </p>
            </div>
            <button
              onClick={onResetProcessConfig}
              className="p-1.5 rounded bg-[#1C2230] hover:bg-[#262F42] border border-[#262F42] text-[#94A3B8] hover:text-white"
              title="Đặt lại thông số xử lý ảnh"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Smart Background Removal Card */}
          <div className="p-3 rounded-md bg-[#0B0D13] border border-[#262F42] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#F3F6FA]">
                Chế Độ Tách Nền Tự Động
              </span>
              <span className="px-1.5 py-0.5 rounded bg-[#10B981]/15 text-[#10B981] font-mono-tech text-[10px]">
                1-BIT MASK
              </span>
            </div>

            <div className="grid grid-cols-3 gap-1">
              {(
                [
                  { id: 'auto-flood', label: 'Flood Viền' },
                  { id: 'chroma-global', label: 'Chroma Key' },
                  { id: 'none', label: 'Giữ Nền' },
                ] as Array<{ id: RemoveBgMode; label: string }>
              ).map((m) => (
                <button
                  key={m.id}
                  onClick={() => onUpdateProcessConfig({ removeBgMode: m.id })}
                  className={`py-1.5 px-2 rounded text-[11px] font-semibold border transition ${
                    processConfig.removeBgMode === m.id
                      ? 'bg-[#00E5FF]/15 border-[#00E5FF] text-[#00E5FF]'
                      : 'bg-[#131722] border-[#262F42] text-[#94A3B8]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {processConfig.removeBgMode !== 'none' && (
              <>
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-[#94A3B8]">Độ Nhạy Xóa Nền (Tolerance)</span>
                    <span className="font-mono-tech text-[#00E5FF]">
                      {processConfig.tolerance}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={95}
                    value={processConfig.tolerance}
                    onChange={(e) =>
                      onUpdateProcessConfig({ tolerance: Number(e.target.value) })
                    }
                    className="w-full studio-slider"
                  />
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-6 h-6 rounded border border-white/30 shrink-0"
                      style={{
                        backgroundColor:
                          processConfig.bgKeyColor || autoDetectedBgHex,
                      }}
                    />
                    <div className="text-[11px]">
                      <div className="text-[#F3F6FA] font-medium">
                        Màu nền:{' '}
                        <span className="font-mono-tech text-[#00E5FF]">
                          {processConfig.bgKeyColor ||
                            `${autoDetectedBgHex} (Auto)`}
                        </span>
                      </div>
                      <div className="text-[10px] text-[#94A3B8]">
                        Click lên nền ảnh ở giữa để chấm màu
                      </div>
                    </div>
                  </div>
                  {processConfig.bgKeyColor && (
                    <button
                      onClick={() => onUpdateProcessConfig({ bgKeyColor: null })}
                      className="px-2 py-1 rounded bg-[#1C2230] text-[10px] text-[#94A3B8] hover:text-white border border-[#262F42]"
                    >
                      Auto Góc
                    </button>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Pixel Art & MUGEN Outline Card */}
          <div className="p-3 rounded-md bg-[#0B0D13] border border-[#262F42] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#F3F6FA] flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-[#FF3366]" />
                Lượng Tử Hóa Pixel Art & Viền
              </span>
              <button
                onClick={() =>
                  onUpdateProcessConfig({
                    flipHorizontal: !processConfig.flipHorizontal,
                  })
                }
                className={`px-2 py-1 rounded text-[10px] font-semibold flex items-center gap-1 border transition ${
                  processConfig.flipHorizontal
                    ? 'bg-[#FF3366]/20 border-[#FF3366] text-[#FF3366]'
                    : 'bg-[#131722] border-[#262F42] text-[#94A3B8]'
                }`}
                title="Đảo chiều ngang để nhân vật nhìn sang phải chuẩn MUGEN"
              >
                <FlipHorizontal className="w-3 h-3" />
                Lật Ngang
              </button>
            </div>

            {/* Target Sprite Height */}
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-[#94A3B8]">Chiều Cao Sprite Nhân Vật</span>
                <span className="font-mono-tech text-[#00E5FF]">
                  {processConfig.targetHeight}px
                </span>
              </div>
              <input
                type="range"
                min={120}
                max={260}
                step={10}
                value={processConfig.targetHeight}
                onChange={(e) =>
                  onUpdateProcessConfig({ targetHeight: Number(e.target.value) })
                }
                className="w-full studio-slider"
              />
            </div>

            {/* Pixelation Scale */}
            <div>
              <div className="text-xs text-[#94A3B8] mb-1.5">
                Độ Hạt Điểm Ảnh (Pixel Art Filter)
              </div>
              <div className="grid grid-cols-4 gap-1">
                {([1, 2, 3, 4] as const).map((scale) => (
                  <button
                    key={scale}
                    onClick={() => onUpdateProcessConfig({ pixelScale: scale })}
                    className={`py-1 rounded font-mono-tech text-xs font-bold border transition ${
                      processConfig.pixelScale === scale
                        ? 'bg-[#00E5FF]/15 border-[#00E5FF] text-[#00E5FF]'
                        : 'bg-[#131722] border-[#262F42] text-[#94A3B8]'
                    }`}
                  >
                    {scale === 1 ? '1x HD' : `${scale}x Pixel`}
                  </button>
                ))}
              </div>
            </div>

            {/* Color Limit (Indexed Palette) */}
            <div>
              <div className="text-xs text-[#94A3B8] mb-1.5">
                Giới Hạn Bảng Màu (.ACT Indexed)
              </div>
              <div className="grid grid-cols-4 gap-1">
                {([256, 64, 32, 16] as const).map((limit) => (
                  <button
                    key={limit}
                    onClick={() => onUpdateProcessConfig({ colorLimit: limit })}
                    className={`py-1 rounded font-mono-tech text-xs font-bold border transition ${
                      processConfig.colorLimit === limit
                        ? 'bg-[#FF3366]/20 border-[#FF3366] text-[#FF3366]'
                        : 'bg-[#131722] border-[#262F42] text-[#94A3B8]'
                    }`}
                  >
                    {limit} Màu
                  </button>
                ))}
              </div>
            </div>

            {/* Arcade 1px Sprite Outline */}
            <div>
              <div className="text-xs text-[#94A3B8] mb-1.5">
                Tạo Viền Ngoài Sprite (Arcade Outline)
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    { id: 'black', label: 'Viền Đen 1px (Chuẩn)' },
                    { id: 'dark-adaptive', label: 'Viền Tối Tự Động' },
                    { id: 'cyan-neon', label: 'Viền Điện Tử Cyan' },
                    { id: 'none', label: 'Không Viền' },
                  ] as Array<{ id: OutlineMode; label: string }>
                ).map((o) => (
                  <button
                    key={o.id}
                    onClick={() => onUpdateProcessConfig({ outlineMode: o.id })}
                    className={`py-1.5 px-2 rounded text-[11px] font-medium border transition text-left truncate ${
                      processConfig.outlineMode === o.id
                        ? 'bg-[#1C2230] border-[#00E5FF] text-[#00E5FF]'
                        : 'bg-[#131722] border-[#262F42] text-[#94A3B8]'
                    }`}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Contrast & Saturation */}
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-[#94A3B8]">Tương Phản</span>
                  <span className="font-mono-tech text-[#F3F6FA]">
                    {processConfig.contrast > 0
                      ? `+${processConfig.contrast}`
                      : processConfig.contrast}
                  </span>
                </div>
                <input
                  type="range"
                  min={-30}
                  max={40}
                  value={processConfig.contrast}
                  onChange={(e) =>
                    onUpdateProcessConfig({ contrast: Number(e.target.value) })
                  }
                  className="w-full studio-slider"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-[#94A3B8]">Độ Rực Màu</span>
                  <span className="font-mono-tech text-[#F3F6FA]">
                    {processConfig.saturation > 0
                      ? `+${processConfig.saturation}`
                      : processConfig.saturation}
                  </span>
                </div>
                <input
                  type="range"
                  min={-30}
                  max={45}
                  value={processConfig.saturation}
                  onChange={(e) =>
                    onUpdateProcessConfig({ saturation: Number(e.target.value) })
                  }
                  className="w-full studio-slider"
                />
              </div>
            </div>
          </div>

          {/* Next Step CTA */}
          <button
            onClick={() => onSelectStep('rig')}
            className="w-full py-2.5 px-4 rounded bg-gradient-to-r from-[#00E5FF] to-[#3B82F6] text-[#0B0D13] font-display font-bold text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg hover:brightness-110 transition"
          >
            Tiếp Tục: Khung Xương & Tạo Dáng
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* STEP 2: 2D SKELETON RIGGING & SINGLE-IMAGE POSE SYNTHESIZER */}
      {activeStep === 'rig' && (
        <div className="flex-1 overflow-y-auto p-3.5 space-y-4">
          <div className="border-b border-[#262F42] pb-2.5">
            <h2 className="font-display font-bold text-sm uppercase tracking-wider text-[#F3F6FA] flex items-center gap-1.5">
              <Bone className="w-4 h-4 text-[#00E5FF]" />
              2. Tạo Bộ Chuyển Động Từ 1 Ảnh
            </h2>
            <p className="text-[11px] text-[#94A3B8] mt-0.5">
              Điều khiển các khớp tay, chân, thân và hiệu ứng cho Frame{' '}
              <span className="font-mono-tech text-[#00E5FF]">
                [{currentFrame.group},{currentFrame.index}]
              </span>
            </p>
          </div>

          {/* Quick Auto-Rig & Pose Regeneration Buttons */}
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={onAutoFitRig}
              className="py-2 px-2.5 rounded bg-[#1C2230] hover:bg-[#262F42] border border-[#00E5FF]/50 text-xs font-semibold text-[#00E5FF] flex items-center justify-center gap-1.5 transition"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Tự Bắt Khớp Xương
            </button>
            <button
              onClick={onRegenerateAllAnimations}
              className="py-2 px-2.5 rounded bg-[#FF3366]/15 hover:bg-[#FF3366]/25 border border-[#FF3366]/50 text-xs font-semibold text-[#FF3366] flex items-center justify-center gap-1.5 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Chuẩn 36 Frame
            </button>
          </div>

          {/* Articulated Pose Sliders for Selected Frame */}
          <div className="p-3 rounded-md bg-[#0B0D13] border border-[#262F42] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#F3F6FA]">
                Tư Thế Khung Hình ({currentAction.viName})
              </span>
              <span className="font-mono-tech text-[10px] text-[#F59E0B]">
                FRAME #{currentFrame.index}
              </span>
            </div>

            {/* Lead Arm Angle & Punch Reach */}
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-[#94A3B8]">Góc Tay Đấm Trước (Lead Arm)</span>
                <span className="font-mono-tech text-[#00E5FF]">
                  {currentFrame.pose.leadArmAngle}°
                </span>
              </div>
              <input
                type="range"
                min={-90}
                max={90}
                value={currentFrame.pose.leadArmAngle}
                onChange={(e) =>
                  updatePose({ leadArmAngle: Number(e.target.value) })
                }
                className="w-full studio-slider"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-[#94A3B8]">Độ Vươn Dài Tay Đấm (Reach)</span>
                <span className="font-mono-tech text-[#FF3366]">
                  {Math.round(currentFrame.pose.leadArmStretch * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0.75}
                max={1.85}
                step={0.05}
                value={currentFrame.pose.leadArmStretch}
                onChange={(e) =>
                  updatePose({ leadArmStretch: Number(e.target.value) })
                }
                className="w-full studio-slider"
              />
            </div>

            {/* Lead Leg Kick Angle & Lift */}
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-[#94A3B8]">Góc Đá Chân Trước (Kick Angle)</span>
                <span className="font-mono-tech text-[#00E5FF]">
                  {currentFrame.pose.leadLegAngle}°
                </span>
              </div>
              <input
                type="range"
                min={-85}
                max={65}
                value={currentFrame.pose.leadLegAngle}
                onChange={(e) =>
                  updatePose({ leadLegAngle: Number(e.target.value) })
                }
                className="w-full studio-slider"
              />
            </div>

            {/* Torso Lean & Vertical Squat/Jump Bob */}
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-[#94A3B8]">Nghiêng Thân</span>
                  <span className="font-mono-tech text-[#F3F6FA]">
                    {currentFrame.pose.torsoLean}°
                  </span>
                </div>
                <input
                  type="range"
                  min={-35}
                  max={40}
                  value={currentFrame.pose.torsoLean}
                  onChange={(e) =>
                    updatePose({ torsoLean: Number(e.target.value) })
                  }
                  className="w-full studio-slider"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-[#94A3B8]">Độ Nhún / Nhảy</span>
                  <span className="font-mono-tech text-[#F3F6FA]">
                    {currentFrame.pose.torsoBobY}px
                  </span>
                </div>
                <input
                  type="range"
                  min={-35}
                  max={30}
                  value={currentFrame.pose.torsoBobY}
                  onChange={(e) =>
                    updatePose({ torsoBobY: Number(e.target.value) })
                  }
                  className="w-full studio-slider"
                />
              </div>
            </div>

            {/* Squash & Stretch */}
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-[#94A3B8]">Co Giãn Ngang</span>
                  <span className="font-mono-tech text-[#F3F6FA]">
                    {Math.round(currentFrame.pose.squashX * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.8}
                  max={1.25}
                  step={0.02}
                  value={currentFrame.pose.squashX}
                  onChange={(e) =>
                    updatePose({ squashX: Number(e.target.value) })
                  }
                  className="w-full studio-slider"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-[#94A3B8]">Co Giãn Dọc</span>
                  <span className="font-mono-tech text-[#F3F6FA]">
                    {Math.round(currentFrame.pose.stretchY * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.72}
                  max={1.22}
                  step={0.02}
                  value={currentFrame.pose.stretchY}
                  onChange={(e) =>
                    updatePose({ stretchY: Number(e.target.value) })
                  }
                  className="w-full studio-slider"
                />
              </div>
            </div>

            {/* Arcade Combat VFX Selector */}
            <div className="pt-1 border-t border-[#262F42]">
              <div className="text-xs font-semibold text-[#F3F6FA] mb-1.5 flex items-center justify-between">
                <span>Hiệu Ứng Vệt Đòn & Chưởng Khí (VFX)</span>
                <input
                  type="color"
                  value={currentFrame.pose.vfxColor}
                  onChange={(e) => updatePose({ vfxColor: e.target.value })}
                  className="w-5 h-5 rounded bg-transparent border-0 cursor-pointer"
                  title="Đổi màu hiệu ứng VFX"
                />
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    { id: 'none', label: 'Không Hiệu Ứng' },
                    { id: 'punch-smear', label: '⚡ Vệt Đấm Tốc Độ' },
                    { id: 'kick-arc', label: '🌙 Vệt Đá Bán Nguyệt' },
                    { id: 'ki-charge', label: '🔥 Tụ Hào Quang Khí' },
                    { id: 'ki-wave', label: '☄️ Sóng Chưởng 236P' },
                    { id: 'hit-flash', label: '💥 Tia Chớp Trúng Đòn' },
                  ] as Array<{ id: VfxType; label: string }>
                ).map((v) => (
                  <button
                    key={v.id}
                    onClick={() => updatePose({ vfxType: v.id })}
                    className={`py-1.5 px-2 rounded text-[11px] font-medium border text-left truncate transition ${
                      currentFrame.pose.vfxType === v.id
                        ? 'bg-[#1C2230] border-[#00E5FF] text-[#00E5FF]'
                        : 'bg-[#131722] border-[#262F42] text-[#94A3B8]'
                    }`}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            onClick={() => onSelectStep('hitbox')}
            className="w-full py-2.5 px-4 rounded bg-gradient-to-r from-[#00E5FF] to-[#3B82F6] text-[#0B0D13] font-display font-bold text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg hover:brightness-110 transition"
          >
            Tiếp Tục: Gắn Hitbox CLSN1 / CLSN2
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* STEP 3: HITBOX (CLSN1 / CLSN2) & GROUND AXIS INSPECTOR */}
      {activeStep === 'hitbox' && (
        <div className="flex-1 overflow-y-auto p-3.5 space-y-4">
          <div className="border-b border-[#262F42] pb-2.5">
            <h2 className="font-display font-bold text-sm uppercase tracking-wider text-[#F3F6FA] flex items-center gap-1.5">
              <Swords className="w-4 h-4 text-[#EF4444]" />
              3. Hộp Va Chạm CLSN1 & CLSN2
            </h2>
            <p className="text-[11px] text-[#94A3B8] mt-0.5">
              Kéo chuột trực tiếp trên nhân vật để vẽ vùng đánh (Đỏ) & vùng cơ thể (Xanh)
            </p>
          </div>

          {/* Axis Offset X / Y Controls */}
          <div className="p-3 rounded-md bg-[#0B0D13] border border-[#262F42] space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#10B981]">
                Gốc Tọa Độ Sàn Đấu Axis (0,0)
              </span>
              <button
                onClick={() =>
                  onUpdateCurrentFrame((f) => ({ ...f, offsetX: 0, offsetY: 0 }))
                }
                className="text-[10px] font-mono-tech text-[#94A3B8] hover:text-white underline"
              >
                Reset (0,0)
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="bg-[#131722] p-2 rounded border border-[#262F42] flex items-center justify-between">
                <span className="text-[11px] text-[#94A3B8]">Offset X:</span>
                <input
                  type="number"
                  value={currentFrame.offsetX}
                  onChange={(e) =>
                    onUpdateCurrentFrame((f) => ({
                      ...f,
                      offsetX: Number(e.target.value),
                    }))
                  }
                  className="w-16 bg-[#0B0D13] border border-[#262F42] rounded px-1.5 py-0.5 text-right font-mono-tech text-xs text-[#F3F6FA]"
                />
              </div>

              <div className="bg-[#131722] p-2 rounded border border-[#262F42] flex items-center justify-between">
                <span className="text-[11px] text-[#94A3B8]">Offset Y:</span>
                <input
                  type="number"
                  value={currentFrame.offsetY}
                  onChange={(e) =>
                    onUpdateCurrentFrame((f) => ({
                      ...f,
                      offsetY: Number(e.target.value),
                    }))
                  }
                  className="w-16 bg-[#0B0D13] border border-[#262F42] rounded px-1.5 py-0.5 text-right font-mono-tech text-xs text-[#F3F6FA]"
                />
              </div>
            </div>
          </div>

          {/* Red Attack Hitboxes (CLSN1) */}
          <div className="p-3 rounded-md bg-[#0B0D13] border border-[#EF4444]/40 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#EF4444] flex items-center gap-1.5">
                <Swords className="w-3.5 h-3.5" />
                Hitbox Tấn Công (CLSN1 - Đỏ)
              </span>
              <button
                onClick={() => {
                  const newBox: ClsnBox = {
                    id: `c1_${Date.now()}`,
                    type: 'clsn1',
                    left: 20,
                    top: -150,
                    right: 105,
                    bottom: -90,
                  };
                  onUpdateCurrentFrame((f) => ({
                    ...f,
                    clsn1: [...f.clsn1, newBox],
                  }));
                }}
                className="px-2 py-1 rounded bg-[#EF4444]/20 hover:bg-[#EF4444]/30 border border-[#EF4444] text-[10px] font-bold text-[#EF4444] flex items-center gap-1"
              >
                <Plus className="w-3 h-3" />
                Thêm CLSN1
              </button>
            </div>

            {currentFrame.clsn1.length === 0 ? (
              <div className="text-[11px] text-[#94A3B8] py-2 text-center bg-[#131722]/60 rounded border border-dashed border-[#262F42]">
                Frame này chưa có vùng gây sát thương. Nhấn "+ Thêm CLSN1" hoặc kéo chuột trên Canvas để vẽ!
              </div>
            ) : (
              <div className="space-y-1.5">
                {currentFrame.clsn1.map((box, idx) => (
                  <div
                    key={box.id}
                    className="p-2 rounded bg-[#131722] border border-[#EF4444]/40 flex items-center justify-between gap-2"
                  >
                    <div className="font-mono-tech text-[11px] text-[#F3F6FA]">
                      <span className="text-[#EF4444] font-bold">
                        Clsn1[{idx}]
                      </span>{' '}
                      = {box.left}, {box.top}, {box.right}, {box.bottom}
                    </div>
                    <button
                      onClick={() =>
                        onUpdateCurrentFrame((f) => ({
                          ...f,
                          clsn1: f.clsn1.filter((b) => b.id !== box.id),
                        }))
                      }
                      className="text-[#94A3B8] hover:text-[#EF4444]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Blue Body Hurtboxes (CLSN2) */}
          <div className="p-3 rounded-md bg-[#0B0D13] border border-[#3B82F6]/40 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#3B82F6] flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5" />
                Hurtbox Cơ Thể (CLSN2 - Xanh)
              </span>
              <div className="flex items-center gap-1">
                <button
                  onClick={onAutoGenerateHurtboxesAll}
                  className="px-2 py-1 rounded bg-[#1C2230] hover:bg-[#262F42] border border-[#262F42] text-[10px] text-[#00E5FF]"
                  title="Tự động bọc Hurtbox xanh chuẩn cho toàn bộ 36 Frame"
                >
                  Auto Mọi Frame
                </button>
                <button
                  onClick={() => {
                    const newBox: ClsnBox = {
                      id: `c2_${Date.now()}`,
                      type: 'clsn2',
                      left: -28,
                      top: -182,
                      right: 28,
                      bottom: 0,
                    };
                    onUpdateCurrentFrame((f) => ({
                      ...f,
                      clsn2: [...f.clsn2, newBox],
                    }));
                  }}
                  className="px-2 py-1 rounded bg-[#3B82F6]/20 hover:bg-[#3B82F6]/30 border border-[#3B82F6] text-[10px] font-bold text-[#3B82F6] flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" />
                  Thêm
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              {currentFrame.clsn2.map((box, idx) => (
                <div
                  key={box.id}
                  className="p-2 rounded bg-[#131722] border border-[#3B82F6]/40 flex items-center justify-between gap-2"
                >
                  <div className="font-mono-tech text-[11px] text-[#F3F6FA]">
                    <span className="text-[#3B82F6] font-bold">
                      Clsn2[{idx}]
                    </span>{' '}
                    = {box.left}, {box.top}, {box.right}, {box.bottom}
                  </div>
                  <button
                    onClick={() =>
                      onUpdateCurrentFrame((f) => ({
                        ...f,
                        clsn2: f.clsn2.filter((b) => b.id !== box.id),
                      }))
                    }
                    className="text-[#94A3B8] hover:text-[#EF4444]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={() => onSelectStep('export')}
            className="w-full py-2.5 px-4 rounded bg-gradient-to-r from-[#FF3366] to-[#F59E0B] text-white font-display font-bold text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg hover:brightness-110 transition"
          >
            Tiếp Tục: Đóng Gói .DEF / .SFF
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* STEP 4: CHARACTER METADATA, LIVE MUGEN CODE & FULL .ZIP EXPORT */}
      {activeStep === 'export' && (
        <div className="flex-1 overflow-y-auto p-3.5 space-y-3.5">
          <div className="border-b border-[#262F42] pb-2">
            <h2 className="font-display font-bold text-sm uppercase tracking-wider text-[#F59E0B] flex items-center gap-1.5">
              <FileArchive className="w-4 h-4 text-[#F59E0B]" />
              4. Xuất Nhân Vật MUGEN Hoàn Chỉnh
            </h2>
            <p className="text-[11px] text-[#94A3B8] mt-0.5">
              Đóng gói đầy đủ .DEF, .SFF nhị phân, .AIR, .CNS, .CMD & 6 bảng màu .ACT
            </p>
          </div>

          {/* Character Metadata & Combat Stats */}
          <div className="p-3 rounded-md bg-[#0B0D13] border border-[#262F42] space-y-2.5">
            <div>
              <label className="block text-[11px] text-[#94A3B8] mb-1">
                Tên Hiển Thị Trong Game (DisplayName)
              </label>
              <input
                type="text"
                value={charMeta.displayName}
                onChange={(e) => {
                  const displayName = e.target.value;
                  const safe = displayName
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, '_')
                    .replace(/^_|_$/g, '');
                  onUpdateCharMeta({
                    displayName,
                    name: safe || 'mugen_fighter',
                  });
                }}
                className="w-full bg-[#131722] border border-[#262F42] focus:border-[#00E5FF] rounded px-2.5 py-1.5 text-xs text-[#F3F6FA] outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] text-[#94A3B8] mb-1">
                  Tên File (.def / .sff)
                </label>
                <input
                  type="text"
                  value={charMeta.name}
                  onChange={(e) => onUpdateCharMeta({ name: e.target.value })}
                  className="w-full bg-[#131722] border border-[#262F42] rounded px-2 py-1 font-mono-tech text-xs text-[#00E5FF]"
                />
              </div>

              <div>
                <label className="block text-[10px] text-[#94A3B8] mb-1">
                  Chuẩn Engine
                </label>
                <select
                  value={charMeta.mugenVersion}
                  onChange={(e) =>
                    onUpdateCharMeta({
                      mugenVersion: e.target.value as MugenCharMeta['mugenVersion'],
                    })
                  }
                  className="w-full bg-[#131722] border border-[#262F42] rounded px-2 py-1 text-xs text-[#F3F6FA]"
                >
                  <option value="1.1">MUGEN 1.1</option>
                  <option value="1.0">MUGEN 1.0</option>
                  <option value="Ikemen GO">Ikemen GO</option>
                </select>
              </div>
            </div>

            {/* Combat Stats: Life, Attack, Defence */}
            <div className="grid grid-cols-3 gap-2 pt-1">
              <div className="bg-[#131722] p-1.5 rounded border border-[#262F42]">
                <div className="text-[10px] text-[#94A3B8]">Máu (Life)</div>
                <input
                  type="number"
                  step={50}
                  value={charMeta.life}
                  onChange={(e) =>
                    onUpdateCharMeta({ life: Number(e.target.value) })
                  }
                  className="w-full bg-transparent font-mono-tech text-xs font-bold text-[#10B981] outline-none mt-0.5"
                />
              </div>

              <div className="bg-[#131722] p-1.5 rounded border border-[#262F42]">
                <div className="text-[10px] text-[#94A3B8]">Công (Atk)</div>
                <input
                  type="number"
                  step={5}
                  value={charMeta.attack}
                  onChange={(e) =>
                    onUpdateCharMeta({ attack: Number(e.target.value) })
                  }
                  className="w-full bg-transparent font-mono-tech text-xs font-bold text-[#FF3366] outline-none mt-0.5"
                />
              </div>

              <div className="bg-[#131722] p-1.5 rounded border border-[#262F42]">
                <div className="text-[10px] text-[#94A3B8]">Thủ (Def)</div>
                <input
                  type="number"
                  step={5}
                  value={charMeta.defence}
                  onChange={(e) =>
                    onUpdateCharMeta({ defence: Number(e.target.value) })
                  }
                  className="w-full bg-transparent font-mono-tech text-xs font-bold text-[#00E5FF] outline-none mt-0.5"
                />
              </div>
            </div>
          </div>

          {/* Live Generated MUGEN Script Inspector (.DEF / .AIR / .CNS / .CMD) */}
          <div className="p-2.5 rounded-md bg-[#0B0D13] border border-[#262F42] space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1">
                <Code2 className="w-3.5 h-3.5 text-[#00E5FF]" />
                {(['def', 'air', 'cns', 'cmd'] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setCodeTab(tab)}
                    className={`px-2 py-0.5 rounded font-mono-tech text-[10px] font-bold uppercase transition ${
                      codeTab === tab
                        ? 'bg-[#00E5FF] text-[#0B0D13]'
                        : 'bg-[#131722] text-[#94A3B8] hover:text-white'
                    }`}
                  >
                    .{tab}
                  </button>
                ))}
              </div>
              <button
                onClick={handleCopyCode}
                className="px-2 py-0.5 rounded bg-[#131722] hover:bg-[#1C2230] border border-[#262F42] text-[10px] text-[#94A3B8] hover:text-white flex items-center gap-1"
              >
                {copiedCode ? (
                  <>
                    <Check className="w-3 h-3 text-[#10B981]" />
                    Đã chép
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    Copy
                  </>
                )}
              </button>
            </div>

            <pre className="h-32 overflow-y-auto p-2 rounded bg-[#07090D] border border-[#262F42] font-mono-tech text-[10px] text-[#94A3B8] leading-relaxed select-text">
              {getPreviewCodeText()}
            </pre>
          </div>

          {/* Primary & Secondary Export Buttons */}
          <div className="space-y-2 pt-1">
            <button
              onClick={onExportFullZip}
              disabled={isExporting}
              className="w-full py-3 px-4 rounded bg-gradient-to-r from-[#FF3366] via-[#E11D48] to-[#F59E0B] text-white font-display font-bold text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(255,51,102,0.45)] hover:brightness-110 transition cursor-pointer"
            >
              <Download className="w-4 h-4" />
              {isExporting
                ? 'Đang Biên Dịch Gói .SFF & .ZIP...'
                : `Tải Gói Nhân Vật ${charMeta.name}.ZIP`}
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={onExportSpriteSheetPng}
                className="py-2 px-2.5 rounded bg-[#1C2230] hover:bg-[#262F42] border border-[#262F42] hover:border-[#00E5FF] text-xs font-semibold text-[#F3F6FA] flex items-center justify-center gap-1.5 transition"
              >
                <Grid className="w-3.5 h-3.5 text-[#00E5FF]" />
                Tải SpriteSheet .PNG
              </button>

              <button
                onClick={onExportSffOnly}
                className="py-2 px-2.5 rounded bg-[#1C2230] hover:bg-[#262F42] border border-[#262F42] hover:border-[#F59E0B] text-xs font-semibold text-[#F3F6FA] flex items-center justify-center gap-1.5 transition"
              >
                <FileArchive className="w-3.5 h-3.5 text-[#F59E0B]" />
                Tải File .SFF Lẻ
              </button>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
};
