import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  MugenAction,
  MugenCharMeta,
  MugenFrame,
  PalettePreset,
  PipelineStep,
  RigNode,
  SampleCharacterPreset,
  SpriteProcessConfig,
} from './types/mugen';
import {
  createDefaultMugenActions,
  DEFAULT_CHAR_META,
  DEFAULT_PROCESS_CONFIG,
  DEFAULT_RIG_NODES,
  generateSampleCharacterDataUrl,
  PALETTE_PRESETS,
} from './utils/sampleCharacters';
import {
  autoFitRigToSprite,
  processSourceToCleanSprite,
  renderAnimatedMugenFrame,
} from './utils/spriteEngine';
import {
  CompiledSpriteEntry,
  compileMugenSffV1Binary,
  exportCompleteMugenCharacterZip,
  generateFullSpriteSheetCanvas,
} from './utils/mugenExporter';
import { ActionTreeSidebar } from './components/ActionTreeSidebar';
import { StudioCanvasViewport } from './components/StudioCanvasViewport';
import { AnimationTimelineDock } from './components/AnimationTimelineDock';
import { ContextualInspectorDock } from './components/ContextualInspectorDock';
import {
  Bone,
  CheckCircle2,
  Download,
  FileArchive,
  Flame,
  Gamepad2,
  Sparkles,
  Swords,
  Upload,
  Wand2,
} from 'lucide-react';

export function App() {
  // Pipeline Step State
  const [activeStep, setActiveStep] = useState<PipelineStep>('import');
  const [sandboxActive, setSandboxActive] = useState<boolean>(false);

  // Source Single Image State
  const [sourceImage, setSourceImage] = useState<HTMLImageElement | null>(null);
  const [sourceImageUrl, setSourceImageUrl] = useState<string>('');
  const [sourceFileName, setSourceFileName] = useState<string>(
    'kurogane_ryu_art.png'
  );
  const [sourceFormatBadge, setSourceFormatBadge] = useState<string>('PNG');
  const [activePresetId, setActivePresetId] = useState<string>('kurogane_ryu');

  // Sprite Processing State
  const [processConfig, setProcessConfig] = useState<SpriteProcessConfig>(
    DEFAULT_PROCESS_CONFIG
  );
  const [processedSprite, setProcessedSprite] =
    useState<HTMLCanvasElement | null>(null);
  const [palette256, setPalette256] = useState<Uint8Array>(new Uint8Array(768));
  const [autoDetectedBgHex, setAutoDetectedBgHex] = useState<string>('#1E293B');
  const manualMaskCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [maskVersion, setMaskVersion] = useState<number>(0);

  // 2D Skeleton Rigging State (9 joints)
  const [rigNodes, setRigNodes] = useState<RigNode[]>(DEFAULT_RIG_NODES);

  // MUGEN Actions, Frames & Active Selection
  const [actions, setActions] = useState<MugenAction[]>(() =>
    createDefaultMugenActions()
  );
  const [selectedActionId, setSelectedActionId] = useState<number>(0);
  const [selectedFrameIdx, setSelectedFrameIdx] = useState<number>(0);
  const [isPlayingAnim, setIsPlayingAnim] = useState<boolean>(false);

  // Character Metadata & Active .ACT Palette
  const [charMeta, setCharMeta] = useState<MugenCharMeta>(DEFAULT_CHAR_META);
  const [activePalette, setActivePalette] = useState<PalettePreset>(
    PALETTE_PRESETS[0]
  );
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3400);
  }, []);

  // Load an image URL into an HTMLImageElement and initialize manual mask canvas
  const loadSourceImageFromUrl = useCallback(
    (
      url: string,
      fileName: string,
      formatLabel: string,
      autoFitSkeleton = true
    ) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        const mask = document.createElement('canvas');
        mask.width = Math.max(64, img.width);
        mask.height = Math.max(64, img.height);
        manualMaskCanvasRef.current = mask;

        setSourceImage(img);
        setSourceImageUrl(url);
        setSourceFileName(fileName);
        setSourceFormatBadge(formatLabel.toUpperCase());

        // Immediately run processing & auto-fit skeleton if requested
        const result = processSourceToCleanSprite(img, processConfig, mask);
        setProcessedSprite(result.canvas);
        setPalette256(result.palette256);
        setAutoDetectedBgHex(result.autoDetectedBgHex);

        if (autoFitSkeleton) {
          setRigNodes((prevNodes) =>
            autoFitRigToSprite(result.canvas, prevNodes)
          );
        }
      };
      img.src = url;
    },
    [processConfig]
  );

  // Initialize with default sample character on first mount
  useEffect(() => {
    const defaultUrl = generateSampleCharacterDataUrl('kurogane_ryu');
    loadSourceImageFromUrl(defaultUrl, 'kurogane_ryu_art.png', 'PNG', true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-process sprite whenever processConfig or manual eraser mask changes
  useEffect(() => {
    if (!sourceImage) return;
    const result = processSourceToCleanSprite(
      sourceImage,
      processConfig,
      manualMaskCanvasRef.current
    );
    setProcessedSprite(result.canvas);
    setPalette256(result.palette256);
    setAutoDetectedBgHex(result.autoDetectedBgHex);
  }, [sourceImage, processConfig, maskVersion]);

  // Handle user uploading any image file (PNG, JPG, WEBP, GIF, BMP, SVG, AVIF)
  const handleUserFile = useCallback(
    (file: File) => {
      if (!file) return;
      const ext =
        file.name.split('.').pop()?.toUpperCase() ||
        file.type.split('/').pop()?.toUpperCase() ||
        'IMG';
      const reader = new FileReader();
      reader.onload = (ev) => {
        const dataUrl = ev.target?.result as string;
        if (!dataUrl) return;
        setActivePresetId('custom');
        const baseName = file.name
          .replace(/\.[^/.]+$/, '')
          .replace(/[^a-zA-Z0-9_ ]/g, ' ')
          .trim();
        const safeCode =
          baseName.toLowerCase().replace(/\s+/g, '_') || 'custom_fighter';

        setCharMeta((prev) => ({
          ...prev,
          displayName: baseName || 'Custom Fighter',
          name: safeCode,
        }));
        setProcessConfig((prev) => ({ ...prev, bgKeyColor: null }));
        loadSourceImageFromUrl(dataUrl, file.name, ext, true);
        showToast(
          `Đã nạp ảnh "${file.name}" (${ext}) & tự động tách nền + tạo 36 frame MUGEN!`
        );
      };
      reader.readAsDataURL(file);
    },
    [loadSourceImageFromUrl, showToast]
  );

  // Support global Ctrl+V clipboard image paste!
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
          const file = items[i].getAsFile();
          if (file) {
            handleUserFile(file);
            break;
          }
        }
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [handleUserFile]);

  // Switch between built-in sample characters
  const handleSelectPreset = (preset: SampleCharacterPreset) => {
    setActivePresetId(preset.id);
    const dataUrl = generateSampleCharacterDataUrl(preset.id);
    setCharMeta((prev) => ({
      ...prev,
      ...preset.defaultMeta,
    }));
    setProcessConfig((prev) => ({ ...prev, bgKeyColor: null }));
    loadSourceImageFromUrl(dataUrl, `${preset.id}_origin.png`, 'PNG', true);
    showToast(`Đã chuyển sang nhân vật mẫu: ${preset.name}`);
  };

  // Current selected Action & Frame
  const currentAction: MugenAction =
    actions.find((a) => a.actionId === selectedActionId) || actions[0];
  const safeFrameIdx = Math.min(
    selectedFrameIdx,
    currentAction.frames.length - 1
  );
  const currentFrame: MugenFrame =
    currentAction.frames[safeFrameIdx] || currentAction.frames[0];
  const prevFrame: MugenFrame | null =
    safeFrameIdx > 0
      ? currentAction.frames[safeFrameIdx - 1]
      : currentAction.frames.length > 1
      ? currentAction.frames[currentAction.frames.length - 1]
      : null;

  // Animation playback loop in Studio Canvas
  useEffect(() => {
    if (!isPlayingAnim || sandboxActive) return;
    const durationMs = Math.max(45, (currentFrame.ticks / 60) * 1000);
    const timer = setTimeout(() => {
      setSelectedFrameIdx((idx) => (idx + 1) % currentAction.frames.length);
    }, durationMs);
    return () => clearTimeout(timer);
  }, [isPlayingAnim, sandboxActive, currentFrame.ticks, currentAction.frames.length]);

  const handleUpdateCurrentFrame = (updater: (f: MugenFrame) => MugenFrame) => {
    setActions((prev) =>
      prev.map((act) => {
        if (act.actionId !== currentAction.actionId) return act;
        return {
          ...act,
          frames: act.frames.map((f, idx) =>
            idx === safeFrameIdx ? updater(f) : f
          ),
        };
      })
    );
  };

  const handleDuplicateFrame = (idx: number) => {
    setActions((prev) =>
      prev.map((act) => {
        if (act.actionId !== currentAction.actionId) return act;
        const source = act.frames[idx];
        const copy: MugenFrame = {
          ...source,
          id: `${act.actionId}_${Date.now()}`,
          index: act.frames.length,
          pose: { ...source.pose },
          clsn1: source.clsn1.map((b) => ({ ...b, id: `c1_${Date.now()}_${Math.random()}` })),
          clsn2: source.clsn2.map((b) => ({ ...b, id: `c2_${Date.now()}_${Math.random()}` })),
        };
        const nextFrames = [
          ...act.frames.slice(0, idx + 1),
          copy,
          ...act.frames.slice(idx + 1),
        ].map((f, i) => ({ ...f, index: i }));
        return { ...act, frames: nextFrames };
      })
    );
    setSelectedFrameIdx(idx + 1);
  };

  const handleDeleteFrame = (idx: number) => {
    if (currentAction.frames.length <= 1) return;
    setActions((prev) =>
      prev.map((act) => {
        if (act.actionId !== currentAction.actionId) return act;
        const nextFrames = act.frames
          .filter((_, i) => i !== idx)
          .map((f, i) => ({ ...f, index: i }));
        return { ...act, frames: nextFrames };
      })
    );
    setSelectedFrameIdx(Math.max(0, idx - 1));
  };

  const handleUpdateFrameTicks = (idx: number, ticks: number) => {
    setActions((prev) =>
      prev.map((act) => {
        if (act.actionId !== currentAction.actionId) return act;
        return {
          ...act,
          frames: act.frames.map((f, i) => (i === idx ? { ...f, ticks } : f)),
        };
      })
    );
  };

  const handleAutoFitRig = () => {
    if (!processedSprite) return;
    setRigNodes((prev) => autoFitRigToSprite(processedSprite, prev));
    showToast('Đã tự động căn chỉnh 9 khớp xương theo bóng nhân vật!');
  };

  const handleAutoGenerateHurtboxesAll = () => {
    const h = processConfig.targetHeight;
    setActions((prev) =>
      prev.map((act) => ({
        ...act,
        frames: act.frames.map((f) => ({
          ...f,
          clsn2: [
            {
              id: `c2_auto_${f.group}_${f.index}`,
              type: 'clsn2',
              left: -28,
              top: act.actionId === 400 ? -Math.round(h * 0.68) : -Math.round(h * 0.92),
              right: 28,
              bottom: 0,
            },
          ],
        })),
      }))
    );
    showToast('Đã tự động bọc Hurtbox cơ thể (CLSN2) cho toàn bộ 36 Frame!');
  };

  // 1-Click Instant Auto-Build Wizard from Single Image
  const handleOneClickMagicBuild = () => {
    if (!processedSprite) return;
    setRigNodes((prev) => autoFitRigToSprite(processedSprite, prev));
    setActions(createDefaultMugenActions());
    setSandboxActive(true);
    showToast(
      '⚡ Đã tự động Build hoàn tất 8 Action MUGEN (36 Sprite + Hitbox CLSN1/CLSN2)! Hãy điều khiển đánh thử ngay!'
    );
  };

  // Export Handlers
  const handleExportFullZip = async () => {
    if (!processedSprite) return;
    setIsExporting(true);
    try {
      await exportCompleteMugenCharacterZip(
        charMeta,
        processedSprite,
        rigNodes,
        actions,
        palette256,
        activePalette
      );
      showToast(
        `Đã tải xuống gói nhân vật "${charMeta.name}_mugen_char.zip" thành công!`
      );
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportSpriteSheetPng = () => {
    if (!processedSprite) return;
    const sheet = generateFullSpriteSheetCanvas(
      processedSprite,
      rigNodes,
      actions,
      activePalette
    );
    const url = sheet.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `${charMeta.name}_mugen_spritesheet.png`;
    a.click();
    showToast('Đã tải xuống bảng Sprite Sheet tổng hợp (.PNG)!');
  };

  const handleExportSffOnly = () => {
    if (!processedSprite) return;
    const entries: CompiledSpriteEntry[] = [];
    for (const act of actions) {
      for (const frame of act.frames) {
        const rendered = renderAnimatedMugenFrame(
          processedSprite,
          rigNodes,
          frame.pose,
          activePalette
        );
        entries.push({
          group: frame.group,
          index: frame.index,
          axisX: rendered.axisX - Math.round(frame.offsetX),
          axisY: rendered.axisY - Math.round(frame.offsetY),
          canvas: rendered.canvas,
        });
      }
    }
    const sffBytes = compileMugenSffV1Binary(entries, palette256);
    const blob = new Blob([sffBytes.buffer as ArrayBuffer], {
      type: 'application/octet-stream',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${charMeta.name}.sff`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Đã tải xuống file Sprite nhị phân "${charMeta.name}.sff"!`);
  };

  const PIPELINE_STEPS: Array<{
    id: PipelineStep;
    stepNum: number;
    label: string;
    icon: React.ReactNode;
  }> = [
    {
      id: 'import',
      stepNum: 1,
      label: 'Import & Tách Nền',
      icon: <Wand2 className="w-3.5 h-3.5" />,
    },
    {
      id: 'rig',
      stepNum: 2,
      label: 'Khung Xương & Tạo Dáng',
      icon: <Bone className="w-3.5 h-3.5" />,
    },
    {
      id: 'hitbox',
      stepNum: 3,
      label: 'Hitbox CLSN & Animation',
      icon: <Swords className="w-3.5 h-3.5" />,
    },
    {
      id: 'export',
      stepNum: 4,
      label: 'Đóng Gói .DEF / .SFF',
      icon: <FileArchive className="w-3.5 h-3.5" />,
    },
  ];

  return (
    <div className="w-screen h-screen bg-[#0B0D13] text-[#F3F6FA] flex flex-col overflow-hidden select-none">
      {/* Hidden Multi-Format File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif,image/bmp,image/svg+xml,image/avif,.png,.jpg,.jpeg,.webp,.gif,.bmp,.svg,.avif"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleUserFile(file);
          e.target.value = '';
        }}
        className="hidden"
      />

      {/* TOP PIPELINE HEADER BAR (56px height) */}
      <header className="h-14 px-4 bg-[#131722] border-b border-[#262F42] flex items-center justify-between gap-3 shrink-0 z-20">
        {/* Brand Identity */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="w-9 h-9 rounded bg-gradient-to-br from-[#FF3366] to-[#F59E0B] flex items-center justify-center shadow-[0_0_15px_rgba(255,51,102,0.4)]">
            <Flame className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display font-bold text-base tracking-wider uppercase text-white">
                MUGEN<span className="text-[#FF3366]">FORGE</span>
              </span>
              <span className="px-1.5 py-0.5 rounded bg-[#1C2230] border border-[#262F42] font-mono-tech text-[10px] text-[#00E5FF]">
                1-IMAGE TO CHAR
              </span>
            </div>
            <div className="text-[10px] text-[#94A3B8]">
              Tạo Nhân Vật & Sprite MUGEN Chỉ Từ 1 Bức Ảnh Lẻ
            </div>
          </div>
        </div>

        {/* Center 4-Step Guided Pipeline Switcher */}
        <nav className="flex items-center gap-1 bg-[#0B0D13] p-1 rounded-md border border-[#262F42]">
          {PIPELINE_STEPS.map((st) => {
            const isActive = activeStep === st.id && !sandboxActive;
            return (
              <button
                key={st.id}
                onClick={() => {
                  setSandboxActive(false);
                  setActiveStep(st.id);
                }}
                className={`px-3 py-1.5 rounded text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
                  isActive
                    ? 'bg-[#1C2230] text-[#00E5FF] border border-[#00E5FF]/60 shadow-[0_0_12px_rgba(0,229,255,0.18)]'
                    : 'text-[#94A3B8] hover:text-white border border-transparent'
                }`}
              >
                <span
                  className={`w-4 h-4 rounded-full font-mono-tech text-[10px] flex items-center justify-center font-bold ${
                    isActive
                      ? 'bg-[#00E5FF] text-[#0B0D13]'
                      : 'bg-[#1C2230] text-[#94A3B8]'
                  }`}
                >
                  {st.stepNum}
                </span>
                {st.icon}
                <span className="hidden xl:inline">{st.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right: Quick Upload, 1-Click Auto Build & Primary .ZIP Export */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="px-3 py-1.5 rounded bg-[#1C2230] hover:bg-[#262F42] border border-[#262F42] hover:border-[#00E5FF] text-xs font-semibold text-[#F3F6FA] flex items-center gap-1.5 transition cursor-pointer"
            title="Hỗ trợ PNG, JPG, WEBP, GIF, BMP, SVG, AVIF hoặc dán Ctrl+V"
          >
            <Upload className="w-3.5 h-3.5 text-[#00E5FF]" />
            Import Ảnh Gốc
          </button>

          <button
            onClick={handleOneClickMagicBuild}
            className="px-3 py-1.5 rounded bg-[#00E5FF]/15 hover:bg-[#00E5FF]/25 border border-[#00E5FF] text-xs font-bold text-[#00E5FF] flex items-center gap-1.5 transition cursor-pointer shadow-[0_0_12px_rgba(0,229,255,0.2)]"
            title="Tự động tách nền, bắt khớp xương, sinh đủ 36 Sprite & vào Sân Đấu MUGEN ngay!"
          >
            <Sparkles className="w-3.5 h-3.5" />
            ⚡ Auto-Build & Đánh Thử
          </button>

          <button
            onClick={handleExportFullZip}
            disabled={isExporting}
            className="px-3.5 py-1.5 rounded bg-gradient-to-r from-[#FF3366] to-[#F59E0B] hover:brightness-110 text-white font-display font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-[0_0_15px_rgba(255,51,102,0.4)] transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            {isExporting ? 'Đang đóng gói...' : 'Xuất Char (.ZIP)'}
          </button>
        </div>
      </header>

      {/* MAIN STUDIO WORKBENCH (3-Column Docked Layout) */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* LEFT DOCK: Source Image, Presets, Action Tree & 6 .ACT Palettes */}
        <ActionTreeSidebar
          sourceImageUrl={sourceImageUrl}
          sourceFileName={sourceFileName}
          sourceFormatBadge={sourceFormatBadge}
          activePresetId={activePresetId}
          onSelectPreset={handleSelectPreset}
          onTriggerFileUpload={() => fileInputRef.current?.click()}
          actions={actions}
          selectedActionId={selectedActionId}
          onSelectAction={(id) => {
            setSelectedActionId(id);
            setSelectedFrameIdx(0);
          }}
          activePaletteId={activePalette.id}
          onSelectPalette={setActivePalette}
        />

        {/* CENTER WORKSPACE: Interactive Pixel Canvas + Bottom Frame Timeline */}
        <main className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
          <StudioCanvasViewport
            activeStep={activeStep}
            sourceImage={sourceImage}
            processedSprite={processedSprite}
            processConfig={processConfig}
            onUpdateProcessConfig={(partial) =>
              setProcessConfig((prev) => ({ ...prev, ...partial }))
            }
            manualMaskCanvas={manualMaskCanvasRef.current}
            onClearManualMask={() => {
              if (manualMaskCanvasRef.current) {
                const ctx = manualMaskCanvasRef.current.getContext('2d')!;
                ctx.clearRect(
                  0,
                  0,
                  manualMaskCanvasRef.current.width,
                  manualMaskCanvasRef.current.height
                );
                setMaskVersion((v) => v + 1);
                showToast('Đã khôi phục vùng tẩy thủ công!');
              }
            }}
            onMaskUpdated={() => setMaskVersion((v) => v + 1)}
            rigNodes={rigNodes}
            onUpdateRigNodes={setRigNodes}
            onAutoFitRig={handleAutoFitRig}
            currentAction={currentAction}
            currentFrame={currentFrame}
            prevFrame={prevFrame}
            onUpdateCurrentFrame={handleUpdateCurrentFrame}
            isPlayingAnim={isPlayingAnim}
            activePalette={activePalette}
            charMeta={charMeta}
            allActions={actions}
            onUploadFileTrigger={() => fileInputRef.current?.click()}
            onFileDropped={handleUserFile}
            sandboxActive={sandboxActive}
            onToggleSandbox={setSandboxActive}
          />

          {/* Bottom Animation Timeline Strip (visible when in Studio Canvas mode) */}
          {!sandboxActive && (
            <AnimationTimelineDock
              baseSprite={processedSprite}
              rigNodes={rigNodes}
              activePalette={activePalette}
              currentAction={currentAction}
              selectedFrameIdx={safeFrameIdx}
              onSelectFrameIdx={setSelectedFrameIdx}
              isPlaying={isPlayingAnim}
              onTogglePlay={() => setIsPlayingAnim((p) => !p)}
              onDuplicateFrame={handleDuplicateFrame}
              onDeleteFrame={handleDeleteFrame}
              onUpdateFrameTicks={handleUpdateFrameTicks}
            />
          )}
        </main>

        {/* RIGHT DOCK: Step-Specific Contextual Inspector */}
        <ContextualInspectorDock
          activeStep={activeStep}
          onSelectStep={(st) => {
            setSandboxActive(false);
            setActiveStep(st);
          }}
          processConfig={processConfig}
          autoDetectedBgHex={autoDetectedBgHex}
          onUpdateProcessConfig={(partial) =>
            setProcessConfig((prev) => ({ ...prev, ...partial }))
          }
          onResetProcessConfig={() => setProcessConfig(DEFAULT_PROCESS_CONFIG)}
          rigNodes={rigNodes}
          onAutoFitRig={handleAutoFitRig}
          onRegenerateAllAnimations={() => {
            setActions(createDefaultMugenActions());
            showToast('Đã khôi phục bộ 36 Frame hoạt ảnh chuẩn MUGEN!');
          }}
          currentAction={currentAction}
          currentFrame={currentFrame}
          onUpdateCurrentFrame={handleUpdateCurrentFrame}
          onAutoGenerateHurtboxesAll={handleAutoGenerateHurtboxesAll}
          charMeta={charMeta}
          onUpdateCharMeta={(partial) =>
            setCharMeta((prev) => ({ ...prev, ...partial }))
          }
          allActions={actions}
          activePalette={activePalette}
          onExportFullZip={handleExportFullZip}
          onExportSpriteSheetPng={handleExportSpriteSheetPng}
          onExportSffOnly={handleExportSffOnly}
          isExporting={isExporting}
        />
      </div>

      {/* Floating Notification Toast */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-md bg-[#131722]/95 backdrop-blur-md border border-[#00E5FF] shadow-[0_8px_30px_rgba(0,0,0,0.6)] flex items-center gap-2.5 animate-in fade-in slide-in-from-bottom-3">
          <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" />
          <span className="text-xs font-medium text-[#F3F6FA]">
            {toastMessage}
          </span>
          <button
            onClick={() => setSandboxActive(true)}
            className="ml-2 px-2 py-1 rounded bg-[#FF3366] text-white text-[10px] font-bold flex items-center gap-1 hover:brightness-110"
          >
            <Gamepad2 className="w-3 h-3" />
            Đánh Thử
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
