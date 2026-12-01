import React from 'react';
import {
  MugenAction,
  PalettePreset,
  SampleCharacterPreset,
} from '../types/mugen';
import { PALETTE_PRESETS, SAMPLE_CHARACTERS } from '../utils/sampleCharacters';
import {
  CheckCircle2,
  FolderOpen,
  Image as ImageIcon,
  Palette,
  Sparkles,
  Swords,
} from 'lucide-react';

interface ActionTreeSidebarProps {
  sourceImageUrl: string;
  sourceFileName: string;
  sourceFormatBadge: string;
  activePresetId: string;
  onSelectPreset: (preset: SampleCharacterPreset) => void;
  onTriggerFileUpload: () => void;
  actions: MugenAction[];
  selectedActionId: number;
  onSelectAction: (actionId: number) => void;
  activePaletteId: number;
  onSelectPalette: (preset: PalettePreset) => void;
}

export const ActionTreeSidebar: React.FC<ActionTreeSidebarProps> = ({
  sourceImageUrl,
  sourceFileName,
  sourceFormatBadge,
  activePresetId,
  onSelectPreset,
  onTriggerFileUpload,
  actions,
  selectedActionId,
  onSelectAction,
  activePaletteId,
  onSelectPalette,
}) => {
  return (
    <aside className="w-[272px] h-full bg-[#131722] border-r border-[#262F42] flex flex-col shrink-0 overflow-hidden">
      {/* 1. Single Source Image Card & Multi-format Importer */}
      <div className="p-3 border-b border-[#262F42]">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#94A3B8] flex items-center gap-1.5">
            <ImageIcon className="w-3.5 h-3.5 text-[#00E5FF]" />
            Ảnh Nhân Vật Gốc (1 Ảnh)
          </span>
          <span className="px-1.5 py-0.5 rounded bg-[#1C2230] border border-[#262F42] font-mono-tech text-[10px] text-[#00E5FF]">
            {sourceFormatBadge}
          </span>
        </div>

        <div className="flex items-center gap-2.5 bg-[#0B0D13] p-2 rounded border border-[#262F42]">
          <div className="w-14 h-14 rounded mugen-checkerboard-sm border border-[#262F42] overflow-hidden shrink-0 flex items-center justify-center">
            {sourceImageUrl && (
              <img
                src={sourceImageUrl}
                alt="Source character"
                className="w-full h-full object-contain pixelated-canvas"
              />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div
              className="text-xs font-semibold text-[#F3F6FA] truncate"
              title={sourceFileName}
            >
              {sourceFileName}
            </div>
            <div className="text-[10px] text-[#94A3B8] mt-0.5">
              PNG • JPG • WEBP • GIF • BMP • SVG
            </div>
            <button
              onClick={onTriggerFileUpload}
              className="mt-1.5 w-full px-2 py-1 rounded bg-[#FF3366] hover:bg-[#FF3366]/90 text-white text-[11px] font-semibold flex items-center justify-center gap-1 transition shadow-sm"
            >
              <FolderOpen className="w-3 h-3" />
              Import Ảnh Từ Máy
            </button>
          </div>
        </div>

        {/* Built-in Fighter Presets for Instant 1-Click Demo */}
        <div className="mt-2.5">
          <div className="text-[10px] text-[#94A3B8] mb-1 flex items-center justify-between">
            <span>Hoặc chọn mẫu thử nhanh:</span>
            <Sparkles className="w-3 h-3 text-[#F59E0B]" />
          </div>
          <div className="grid grid-cols-3 gap-1">
            {SAMPLE_CHARACTERS.map((sample) => {
              const active = activePresetId === sample.id;
              return (
                <button
                  key={sample.id}
                  onClick={() => onSelectPreset(sample)}
                  className={`px-1.5 py-1 rounded text-[10px] font-medium truncate border transition ${
                    active
                      ? 'bg-[#1C2230] border-[#00E5FF] text-[#00E5FF]'
                      : 'bg-[#0B0D13] border-[#262F42] text-[#94A3B8] hover:text-white'
                  }`}
                  title={`${sample.name} - ${sample.title}`}
                >
                  {sample.name.split(' ')[0]}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 2. MUGEN Action States Tree ([Begin Action ...]) */}
      <div className="flex-1 flex flex-col min-h-0 p-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#94A3B8] flex items-center gap-1.5">
            <Swords className="w-3.5 h-3.5 text-[#FF3366]" />
            Danh Sách Action (.AIR)
          </span>
          <span className="font-mono-tech text-[10px] text-[#526077]">
            {actions.reduce((acc, a) => acc + a.frames.length, 0)} FRAMES
          </span>
        </div>

        <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
          {actions.map((act) => {
            const isSelected = act.actionId === selectedActionId;
            const hasAttackBox = act.frames.some((f) => f.clsn1.length > 0);
            return (
              <button
                key={act.actionId}
                onClick={() => onSelectAction(act.actionId)}
                className={`w-full text-left p-2 rounded border transition flex items-center justify-between gap-2 ${
                  isSelected
                    ? 'bg-[#1C2230] border-[#00E5FF] shadow-[0_0_12px_rgba(0,229,255,0.12)]'
                    : 'bg-[#0B0D13]/70 border-[#262F42] hover:bg-[#1C2230]/50'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`px-1.5 py-0.5 rounded font-mono-tech text-[10px] font-bold ${
                        isSelected
                          ? 'bg-[#00E5FF] text-[#0B0D13]'
                          : 'bg-[#131722] text-[#94A3B8] border border-[#262F42]'
                      }`}
                    >
                      {act.codeLabel}
                    </span>
                    {hasAttackBox && (
                      <span
                        className="px-1 py-0.5 rounded bg-[#EF4444]/20 border border-[#EF4444]/50 font-mono-tech text-[9px] text-[#EF4444]"
                        title="Có chứa Hitbox tấn công CLSN1"
                      >
                        ATK
                      </span>
                    )}
                  </div>
                  <div className="text-xs font-semibold text-[#F3F6FA] truncate mt-1">
                    {act.viName}
                  </div>
                  <div className="text-[10px] text-[#94A3B8] truncate">
                    {act.commandInput}
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#131722] border border-[#262F42] font-mono-tech text-[10px] text-[#10B981]">
                    <CheckCircle2 className="w-2.5 h-2.5" />
                    {act.frames.length}F
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Quick 256-Color .ACT Palette Selector */}
      <div className="p-3 border-t border-[#262F42] bg-[#0B0D13]/50">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#94A3B8] flex items-center gap-1.5">
            <Palette className="w-3.5 h-3.5 text-[#F59E0B]" />
            Bảng Màu 256-Color (.ACT)
          </span>
          <span className="font-mono-tech text-[10px] text-[#F59E0B]">
            PAL{activePaletteId}.ACT
          </span>
        </div>

        <div className="grid grid-cols-6 gap-1.5">
          {PALETTE_PRESETS.map((pal) => {
            const active = pal.id === activePaletteId;
            return (
              <button
                key={pal.id}
                onClick={() => onSelectPalette(pal)}
                className={`h-7 rounded p-0.5 border transition flex flex-col overflow-hidden ${
                  active
                    ? 'border-[#00E5FF] scale-105 shadow-[0_0_8px_rgba(0,229,255,0.45)]'
                    : 'border-[#262F42] opacity-75 hover:opacity-100'
                }`}
                title={`${pal.badge}: ${pal.viName}`}
              >
                <div
                  className="flex-1 w-full rounded-t-[2px]"
                  style={{ backgroundColor: pal.primaryHex }}
                />
                <div
                  className="h-2 w-full rounded-b-[2px]"
                  style={{ backgroundColor: pal.secondaryHex }}
                />
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
};
