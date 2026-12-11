import React, { useEffect, useRef, useState } from 'react';
import { Crosshair, Grid, ImageIcon, SlidersHorizontal } from 'lucide-react';
import { CIFAR_CLASSES, drawSyntheticCifarScene } from '../data/cifarClasses';
import { LabConfig, Language } from '../types/ml';

interface DatasetStageProps {
  config: LabConfig;
  lang: Language;
  selectedClassId: number;
  onSelectClass: (id: number) => void;
  onUpdateConfig: (partial: Partial<LabConfig>) => void;
}

interface PixelProbe {
  x: number;
  y: number;
  r: number;
  g: number;
  b: number;
  normR: string;
  normG: string;
  normB: string;
}

export function DatasetStage({
  config,
  lang,
  selectedClassId,
  onSelectClass,
  onUpdateConfig,
}: DatasetStageProps) {
  const rawCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const resizedCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const normCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const [probe, setProbe] = useState<PixelProbe>({
    x: 48,
    y: 48,
    r: 132,
    g: 164,
    b: 196,
    normR: '+0.04',
    normG: '+0.29',
    normB: '+0.54',
  });
  const [imageError, setImageError] = useState(false);

  const activeClass = CIFAR_CLASSES[selectedClassId] ?? CIFAR_CLASSES[0];
  const trainBatches = Math.ceil(config.trainSize / config.batchSize);
  const testBatches = Math.ceil(config.testSize / config.batchSize);

  useEffect(() => {
    setImageError(false);
    const rawCanvas = rawCanvasRef.current;
    const resizedCanvas = resizedCanvasRef.current;
    const normCanvas = normCanvasRef.current;
    if (!rawCanvas || !resizedCanvas || !normCanvas) return;

    const rawCtx = rawCanvas.getContext('2d');
    const resizedCtx = resizedCanvas.getContext('2d');
    const normCtx = normCanvas.getContext('2d');
    if (!rawCtx || !resizedCtx || !normCtx) return;

    const renderCanvases = (drawSource: (ctx: CanvasRenderingContext2D, w: number, h: number) => void) => {
      // 1. Original CIFAR-10 32x32 resolution
      rawCanvas.width = 32;
      rawCanvas.height = 32;
      drawSource(rawCtx, 32, 32);

      // 2. Resized MobileNetV2 input (96x96 / 128x128 / 160x160)
      resizedCanvas.width = config.imgSize;
      resizedCanvas.height = config.imgSize;
      resizedCtx.imageSmoothingEnabled = true;
      resizedCtx.imageSmoothingQuality = 'high';
      drawSource(resizedCtx, config.imgSize, config.imgSize);

      // 3. Normalized [-1, 1] heatmap representation
      normCanvas.width = config.imgSize;
      normCanvas.height = config.imgSize;
      const srcData = resizedCtx.getImageData(0, 0, config.imgSize, config.imgSize);
      const outData = normCtx.createImageData(config.imgSize, config.imgSize);

      for (let i = 0; i < srcData.data.length; i += 4) {
        const nr = srcData.data[i] / 127.5 - 1.0; // [-1, 1]
        const ng = srcData.data[i + 1] / 127.5 - 1.0;
        const nb = srcData.data[i + 2] / 127.5 - 1.0;
        // Visualize signed normalized tensor: negative -> cool cobalt, positive -> warm amber/white
        const avg = (nr + ng + nb) / 3;
        if (avg >= 0) {
          outData.data[i] = Math.round(180 + avg * 75);
          outData.data[i + 1] = Math.round(120 + avg * 110);
          outData.data[i + 2] = Math.round(60 + avg * 80);
        } else {
          const mag = Math.abs(avg);
          outData.data[i] = Math.round(40 - mag * 25);
          outData.data[i + 1] = Math.round(105 + mag * 30);
          outData.data[i + 2] = Math.round(180 + mag * 70);
        }
        outData.data[i + 3] = 255;
      }
      normCtx.putImageData(outData, 0, 0);

      // Sample center pixel
      const cx = Math.floor(config.imgSize / 2);
      const cy = Math.floor(config.imgSize / 2);
      const px = resizedCtx.getImageData(cx, cy, 1, 1).data;
      setProbe({
        x: cx,
        y: cy,
        r: px[0],
        g: px[1],
        b: px[2],
        normR: formatSigned(px[0] / 127.5 - 1),
        normG: formatSigned(px[1] / 127.5 - 1),
        normB: formatSigned(px[2] / 127.5 - 1),
      });
    };

    if (activeClass.imageUrl) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        renderCanvases((ctx, w, h) => ctx.drawImage(img, 0, 0, w, h));
      };
      img.onerror = () => {
        setImageError(true);
        renderCanvases((ctx, w, h) => drawSyntheticCifarScene(ctx, activeClass.key, w, h));
      };
      img.src = activeClass.imageUrl;
    } else {
      renderCanvases((ctx, w, h) => drawSyntheticCifarScene(ctx, activeClass.key, w, h));
    }
  }, [activeClass, config.imgSize]);

  const handleCanvasProbe = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = resizedCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = Math.min(canvas.width - 1, Math.max(0, Math.floor((e.clientX - rect.left) * scaleX)));
    const y = Math.min(canvas.height - 1, Math.max(0, Math.floor((e.clientY - rect.top) * scaleY)));

    const px = ctx.getImageData(x, y, 1, 1).data;
    setProbe({
      x,
      y,
      r: px[0],
      g: px[1],
      b: px[2],
      normR: formatSigned(px[0] / 127.5 - 1),
      normG: formatSigned(px[1] / 127.5 - 1),
      normB: formatSigned(px[2] / 127.5 - 1),
    });
  };

  const t =
    lang === 'uz'
      ? {
          kicker: '1-bosqich · Ma’lumotlar va Preprotsessing',
          heading: 'CIFAR-10 tasvirlarini MobileNetV2 formatiga tayyorlash',
          desc: "CIFAR-10 tasvirlari aslida 32×32 piksel o'lchamda bo'ladi. MobileNetV2 kamida 96×96 o'lcham va [-1, +1] oralig'idagi normallashtirilgan tensorlarni talab qiladi.",
          pickClass: 'Sinf namunasini tanlang (10 ta sinf)',
          rawTitle: '1. Asl CIFAR-10',
          rawMeta: '32 × 32 × 3 · uint8 [0..255]',
          resizedTitle: '2. Qayta o‘lchamlash',
          resizedMeta: `${config.imgSize} × ${config.imgSize} × 3 · tf.image.resize`,
          normTitle: '3. Normallashtirilgan tensor',
          normMeta: 'float32 [-1.0 .. +1.0]',
          probeTitle: 'Piksel tensor inspektori (kursorni 2-tasvir ustida yuriting)',
          controlsTitle: "Dataset va Batch parametrlari",
          trainLabel: "O'qitish to'plami (x_train)",
          testLabel: "Test to'plami (x_test)",
          sizeLabel: 'Tasvir o‘lchami (IMG_SIZE)',
          batchLabel: 'Batch hajmi (.batch)',
          batchesSummary: `Har bir epoxada ${trainBatches} ta o'qitish batchi · ${testBatches} ta tekshiruv batchi`,
        }
      : {
          kicker: 'Stage 1 · Dataset & Preprocessing',
          heading: 'Preparing CIFAR-10 tensors for MobileNetV2',
          desc: 'Raw CIFAR-10 images are 32×32 pixels. MobileNetV2 expects upsampled square inputs (minimum 96×96) scaled into [-1, +1] float32 values.',
          pickClass: 'Select a CIFAR-10 class sample (10 classes)',
          rawTitle: '1. Raw CIFAR-10',
          rawMeta: '32 × 32 × 3 · uint8 [0..255]',
          resizedTitle: '2. Resized Input',
          resizedMeta: `${config.imgSize} × ${config.imgSize} × 3 · tf.image.resize`,
          normTitle: '3. Normalized Tensor',
          normMeta: 'float32 [-1.0 .. +1.0]',
          probeTitle: 'Live pixel tensor probe (hover over image 2)',
          controlsTitle: 'Dataset & Batch Parameters',
          trainLabel: 'Training split (x_train)',
          testLabel: 'Test split (x_test)',
          sizeLabel: 'Input size (IMG_SIZE)',
          batchLabel: 'Batch size (.batch)',
          batchesSummary: `${trainBatches} training batches · ${testBatches} validation batches per epoch`,
        };

  return (
    <section id="dataset" className="scroll-mt-20 border-b border-slate-200 bg-white py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl">
          <p className="text-sm font-medium text-sky-700">{t.kicker}</p>
          <h2 className="font-display mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl text-balance">
            {t.heading}
          </h2>
          <p className="mt-2.5 text-base leading-relaxed text-slate-600">{t.desc}</p>
        </div>

        {/* 10-Class Picker */}
        <div className="mt-8">
          <div className="mb-3 flex items-center justify-between text-xs font-medium text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <Grid className="h-3.5 w-3.5 text-slate-400" />
              {t.pickClass}
            </span>
            <span className="font-mono tabular-nums text-slate-500">
              label = {activeClass.id} · {lang === 'uz' ? activeClass.nameUz : activeClass.nameEn}
            </span>
          </div>

          <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
            {CIFAR_CLASSES.map((cls) => {
              const isSelected = cls.id === selectedClassId;
              return (
                <button
                  key={cls.id}
                  type="button"
                  onClick={() => onSelectClass(cls.id)}
                  className={`group flex flex-col items-center rounded-xl border p-2 text-center transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-sky-600 bg-sky-50 text-sky-900'
                      : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  <span className="font-mono text-[11px] text-slate-400 tabular-nums">[{cls.id}]</span>
                  <span className="mt-0.5 w-full truncate text-xs font-medium">
                    {lang === 'uz' ? cls.nameUz : cls.nameEn}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Two-zone sandbox: Left visual preprocessing canvases, Right dataset parameter controls */}
        <div className="mt-8 grid gap-8 lg:grid-cols-12 items-start">
          {/* Left 8 cols: 3-stage Canvas Pipeline + Pixel Probe */}
          <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:p-6">
            <div className="grid gap-5 sm:grid-cols-3">
              {/* Canvas 1: 32x32 */}
              <div>
                <div className="mb-2 flex items-baseline justify-between">
                  <span className="text-sm font-semibold text-slate-900">{t.rawTitle}</span>
                </div>
                <div className="aspect-square overflow-hidden rounded-xl border border-slate-200 bg-white">
                  <canvas
                    ref={rawCanvasRef}
                    className="h-full w-full object-contain"
                    style={{ imageRendering: 'pixelated' }}
                  />
                </div>
                <p className="mt-2 font-mono text-xs text-slate-500 tabular-nums">{t.rawMeta}</p>
              </div>

              {/* Canvas 2: 96x96 Resized + Interactive Probe */}
              <div>
                <div className="mb-2 flex items-baseline justify-between">
                  <span className="text-sm font-semibold text-slate-900">{t.resizedTitle}</span>
                </div>
                <div className="relative aspect-square overflow-hidden rounded-xl border-2 border-sky-500 bg-white">
                  <canvas
                    ref={resizedCanvasRef}
                    onMouseMove={handleCanvasProbe}
                    onClick={handleCanvasProbe}
                    className="h-full w-full cursor-crosshair object-contain"
                  />
                  {imageError && (
                    <span className="sr-only">Fallback scene rendered</span>
                  )}
                </div>
                <p className="mt-2 font-mono text-xs text-slate-500 tabular-nums">{t.resizedMeta}</p>
              </div>

              {/* Canvas 3: Normalized [-1, 1] */}
              <div>
                <div className="mb-2 flex items-baseline justify-between">
                  <span className="text-sm font-semibold text-slate-900">{t.normTitle}</span>
                </div>
                <div className="aspect-square overflow-hidden rounded-xl border border-slate-200 bg-slate-900">
                  <canvas ref={normCanvasRef} className="h-full w-full object-contain" />
                </div>
                <p className="mt-2 font-mono text-xs text-slate-500 tabular-nums">{t.normMeta}</p>
              </div>
            </div>

            {/* Live Pixel Tensor Probe */}
            <div className="mt-6 border-t border-slate-200 pt-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
                  <Crosshair className="h-4 w-4 text-sky-600" />
                  <span>{t.probeTitle}</span>
                </div>
                <span className="font-mono text-xs text-slate-500 tabular-nums">
                  pixel[{probe.y}, {probe.x}]
                </span>
              </div>

              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3.5 py-2.5">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="h-5 w-5 rounded border border-slate-300 shrink-0"
                      style={{ backgroundColor: `rgb(${probe.r}, ${probe.g}, ${probe.b})` }}
                    />
                    <span className="text-xs font-medium text-slate-600">RGB uint8</span>
                  </div>
                  <code className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                    [{probe.r}, {probe.g}, {probe.b}]
                  </code>
                </div>

                <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3.5 py-2.5">
                  <span className="text-xs font-medium text-slate-600">x / 127.5 - 1.0</span>
                  <code className="font-mono text-xs font-semibold text-sky-700 tabular-nums">
                    [{probe.normR}, {probe.normG}, {probe.normB}]
                  </code>
                </div>
              </div>
            </div>
          </div>

          {/* Right 4 cols: Dataset & Batch Controls */}
          <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <SlidersHorizontal className="h-4 w-4 text-sky-600" />
              <span>{t.controlsTitle}</span>
            </div>

            <div className="mt-5 space-y-5">
              {/* Train size slider */}
              <div>
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="train-size-slider" className="font-medium text-slate-700">
                    {t.trainLabel}
                  </label>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    {config.trainSize.toLocaleString()} ta
                  </span>
                </div>
                <input
                  id="train-size-slider"
                  type="range"
                  min={500}
                  max={5000}
                  step={500}
                  value={config.trainSize}
                  onChange={(e) => onUpdateConfig({ trainSize: Number(e.target.value) })}
                  className="lab-slider mt-2 w-full"
                />
                <div className="mt-1 flex justify-between font-mono text-[11px] text-slate-400 tabular-nums">
                  <span>500</span>
                  <span>2000</span>
                  <span>5000</span>
                </div>
              </div>

              {/* Test size slider */}
              <div>
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="test-size-slider" className="font-medium text-slate-700">
                    {t.testLabel}
                  </label>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    {config.testSize.toLocaleString()} ta
                  </span>
                </div>
                <input
                  id="test-size-slider"
                  type="range"
                  min={100}
                  max={1000}
                  step={100}
                  value={config.testSize}
                  onChange={(e) => onUpdateConfig({ testSize: Number(e.target.value) })}
                  className="lab-slider mt-2 w-full"
                />
                <div className="mt-1 flex justify-between font-mono text-[11px] text-slate-400 tabular-nums">
                  <span>100</span>
                  <span>500</span>
                  <span>1000</span>
                </div>
              </div>

              {/* IMG_SIZE segmented buttons */}
              <div>
                <span className="block text-xs font-medium text-slate-700">{t.sizeLabel}</span>
                <div className="mt-2 grid grid-cols-3 gap-1.5 rounded-lg bg-slate-100 p-1">
                  {([96, 128, 160] as const).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => onUpdateConfig({ imgSize: sz })}
                      className={`rounded-md py-1.5 font-mono text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                        config.imgSize === sz
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {sz}×{sz}
                    </button>
                  ))}
                </div>
              </div>

              {/* Batch size segmented buttons */}
              <div>
                <span className="block text-xs font-medium text-slate-700">{t.batchLabel}</span>
                <div className="mt-2 grid grid-cols-3 gap-1.5 rounded-lg bg-slate-100 p-1">
                  {([16, 32, 64] as const).map((bs) => (
                    <button
                      key={bs}
                      type="button"
                      onClick={() => onUpdateConfig({ batchSize: bs })}
                      className={`rounded-md py-1.5 font-mono text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                        config.batchSize === bs
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      batch={bs}
                    </button>
                  ))}
                </div>
              </div>

              {/* Batch calculation readout */}
              <div className="border-t border-slate-200 pt-4 text-xs text-slate-600">
                <div className="flex items-start gap-2">
                  <ImageIcon className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                  <p className="leading-relaxed tabular-nums">{t.batchesSummary}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function formatSigned(val: number): string {
  const rounded = val.toFixed(2);
  return val >= 0 ? `+${rounded}` : rounded;
}
