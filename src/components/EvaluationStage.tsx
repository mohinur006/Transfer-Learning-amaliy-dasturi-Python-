import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Upload, Sparkles } from 'lucide-react';
import { CIFAR_CLASSES, drawSyntheticCifarScene } from '../data/cifarClasses';
import { EpochRecord, InferencePrediction, LabConfig, Language } from '../types/ml';
import { buildConfusionMatrix, predictSampleProbabilities } from '../utils/trainingEngine';

interface EvaluationStageProps {
  config: LabConfig;
  lang: Language;
  latestRecord: EpochRecord | undefined;
  selectedClassId: number;
  onSelectClass: (id: number) => void;
}

export function EvaluationStage({
  config,
  lang,
  latestRecord,
  selectedClassId,
  onSelectClass,
}: EvaluationStageProps) {
  const [hoveredCell, setHoveredCell] = useState<{ row: number; col: number; count: number } | null>(
    null
  );
  const [customImageUrl, setCustomImageUrl] = useState<string | null>(null);
  const [customRgbMeans, setCustomRgbMeans] = useState<{ r: number; g: number; b: number } | null>(
    null
  );

  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const effectiveValAcc = latestRecord ? latestRecord.valAcc : 0.818;
  const effectiveValLoss = latestRecord ? latestRecord.valLoss : 0.542;
  const matrix = buildConfusionMatrix(effectiveValAcc, config.testSize);

  const activeClass = CIFAR_CLASSES[selectedClassId] ?? CIFAR_CLASSES[0];
  const predictions: InferencePrediction[] = customImageUrl
    ? predictSampleProbabilities(null, effectiveValAcc, customRgbMeans ?? { r: 0, g: 0, b: 0 })
    : predictSampleProbabilities(selectedClassId, effectiveValAcc);

  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = config.imgSize;
    canvas.height = config.imgSize;

    const drawSource = (src: HTMLImageElement | null) => {
      if (src) {
        ctx.drawImage(src, 0, 0, config.imgSize, config.imgSize);
      } else {
        drawSyntheticCifarScene(ctx, activeClass.key, config.imgSize, config.imgSize);
      }

      if (customImageUrl) {
        const imgData = ctx.getImageData(0, 0, config.imgSize, config.imgSize).data;
        let sumR = 0;
        let sumG = 0;
        let sumB = 0;
        const count = imgData.length / 4;
        for (let i = 0; i < imgData.length; i += 4) {
          sumR += imgData[i] / 127.5 - 1;
          sumG += imgData[i + 1] / 127.5 - 1;
          sumB += imgData[i + 2] / 127.5 - 1;
        }
        setCustomRgbMeans({
          r: sumR / count,
          g: sumG / count,
          b: sumB / count,
        });
      }
    };

    const targetSrc = customImageUrl ?? activeClass.imageUrl;
    if (targetSrc) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => drawSource(img);
      img.onerror = () => drawSource(null);
      img.src = targetSrc;
    } else {
      drawSource(null);
    }
  }, [activeClass, config.imgSize, customImageUrl]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCustomImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const t =
    lang === 'uz'
      ? {
          kicker: '5-bosqich · Natijani baholash (model.evaluate) va Sinov',
          heading: 'Test to‘plami aniqligi, Chalkashlik matritsasi va Jonli tasniflash',
          desc: "model.evaluate(test_ds) natijalarini sinflar kesimida tahlil qiling va istalgan tasvirni MobileNetV2 tasniflagichidan o'tkazing.",
          testAccLabel: "Test to'plamidagi aniqlik",
          testLossLabel: "Test to'plamidagi yo'qotish",
          samplesLabel: 'Test namunalari soni',
          matrixTitle: '10 × 10 Chalkashlik Matritsasi (Confusion Matrix)',
          matrixHint: 'Katakcha ustiga olib boring — haqiqiy sinf va model bashoratini ko‘ring.',
          trueAxis: 'Haqiqiy sinf (True)',
          predAxis: 'Bashorat (Predicted)',
          inferenceTitle: 'Jonli tasniflash sinovi (model.predict)',
          uploadBtn: 'Rasm yuklash',
          resetSampleBtn: 'CIFAR-10 namunaga qaytish',
          topPreds: 'Top-5 Softmax ehtimolliklari',
          customSource: 'Yuklangan foydalanuvchi tasviri',
        }
      : {
          kicker: 'Stage 5 · Evaluation (model.evaluate) & Inference',
          heading: 'Test Accuracy, Confusion Matrix, and Live Classification',
          desc: 'Inspect per-class model.evaluate(test_ds) performance and test any sample or uploaded image through the preprocessing & Softmax head.',
          testAccLabel: 'Test Accuracy',
          testLossLabel: 'Test Loss',
          samplesLabel: 'Test Samples',
          matrixTitle: '10 × 10 Confusion Matrix',
          matrixHint: 'Hover any cell to inspect true vs predicted counts.',
          trueAxis: 'True Class',
          predAxis: 'Predicted Class',
          inferenceTitle: 'Live Inference Lab (model.predict)',
          uploadBtn: 'Upload Image',
          resetSampleBtn: 'Back to CIFAR-10 sample',
          topPreds: 'Top-5 Softmax Probabilities',
          customSource: 'Uploaded custom image',
        };

  const maxCell = Math.max(1, ...matrix.flat());

  return (
    <section id="evaluation" className="scroll-mt-20 border-b border-slate-200 bg-slate-50 py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-sm font-medium text-sky-700">{t.kicker}</p>
          <h2 className="font-display mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl text-balance">
            {t.heading}
          </h2>
          <p className="mt-2.5 text-base leading-relaxed text-slate-600">{t.desc}</p>
        </div>

        {/* Evaluate Summary Row */}
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <span className="text-xs font-medium text-slate-500">{t.testAccLabel}</span>
            <p className="font-display mt-1.5 text-3xl font-bold text-emerald-700 tabular-nums">
              {(effectiveValAcc * 100).toFixed(2)}%
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <span className="text-xs font-medium text-slate-500">{t.testLossLabel}</span>
            <p className="font-display mt-1.5 text-3xl font-bold text-slate-900 tabular-nums">
              {effectiveValLoss.toFixed(4)}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <span className="text-xs font-medium text-slate-500">{t.samplesLabel}</span>
            <p className="font-display mt-1.5 text-3xl font-bold text-slate-900 tabular-nums">
              {config.testSize.toLocaleString()}
            </p>
          </div>
        </div>

        {/* Matrix + Live Classifier Split */}
        <div className="mt-8 grid gap-8 lg:grid-cols-12 items-start">
          {/* Left 7 cols: 10x10 Confusion Matrix */}
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-base font-bold text-slate-900">{t.matrixTitle}</h3>
              <span className="text-xs text-slate-500">
                {hoveredCell
                  ? `${lang === 'uz' ? CIFAR_CLASSES[hoveredCell.row].nameUz : CIFAR_CLASSES[hoveredCell.row].nameEn} → ${
                      lang === 'uz' ? CIFAR_CLASSES[hoveredCell.col].nameUz : CIFAR_CLASSES[hoveredCell.col].nameEn
                    }: ${hoveredCell.count}`
                  : t.matrixHint}
              </span>
            </div>

            <div className="mt-5 overflow-x-auto">
              <div className="min-w-[520px]">
                <div className="mb-1.5 pl-24 text-center text-[11px] font-medium text-slate-400">
                  {t.predAxis}
                </div>
                <div className="grid grid-cols-[96px_repeat(10,minmax(0,1fr))] gap-1 text-[11px]">
                  <div className="flex items-end pb-1 text-[11px] font-medium text-slate-400">
                    {t.trueAxis}
                  </div>
                  {CIFAR_CLASSES.map((cls) => (
                    <div
                      key={cls.id}
                      className="truncate pb-1 text-center font-medium text-slate-600"
                      title={lang === 'uz' ? cls.nameUz : cls.nameEn}
                    >
                      {(lang === 'uz' ? cls.nameUz : cls.nameEn).slice(0, 4)}
                    </div>
                  ))}

                  {matrix.map((row, rIdx) => (
                    <React.Fragment key={rIdx}>
                      <div className="flex items-center truncate pr-2 text-right font-medium text-slate-700">
                        <span className="ml-auto truncate">
                          {lang === 'uz' ? CIFAR_CLASSES[rIdx].nameUz : CIFAR_CLASSES[rIdx].nameEn}
                        </span>
                      </div>
                      {row.map((val, cIdx) => {
                        const isDiag = rIdx === cIdx;
                        const intensity = val / maxCell;
                        const bg = isDiag
                          ? `rgba(2, 132, 199, ${0.18 + intensity * 0.82})`
                          : val > 0
                          ? `rgba(217, 119, 6, ${0.08 + Math.min(0.65, intensity * 1.4)})`
                          : '#f8fafc';
                        const textColor = isDiag && intensity > 0.45 ? '#ffffff' : '#0f172a';

                        return (
                          <button
                            key={cIdx}
                            type="button"
                            onMouseEnter={() => setHoveredCell({ row: rIdx, col: cIdx, count: val })}
                            onClick={() => {
                              setCustomImageUrl(null);
                              onSelectClass(rIdx);
                            }}
                            style={{ backgroundColor: bg, color: textColor }}
                            className="flex h-8 items-center justify-center rounded font-mono text-[11px] font-medium tabular-nums transition-transform hover:scale-105 cursor-pointer"
                          >
                            {val}
                          </button>
                        );
                      })}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right 5 cols: Live Inference Classifier */}
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-bold text-slate-900">{t.inferenceTitle}</h3>
              <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer">
                <Upload className="h-3.5 w-3.5 text-sky-600" />
                <span>{t.uploadBtn}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="sr-only"
                />
              </label>
            </div>

            {customImageUrl && (
              <button
                type="button"
                onClick={() => setCustomImageUrl(null)}
                className="mt-2 text-xs font-medium text-sky-700 hover:underline cursor-pointer"
              >
                {t.resetSampleBtn}
              </button>
            )}

            <div className="mt-4 flex items-center gap-4">
              <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                <canvas ref={previewCanvasRef} className="h-full w-full object-cover" />
              </div>

              <div className="min-w-0">
                <p className="text-xs text-slate-500">
                  {customImageUrl
                    ? t.customSource
                    : `CIFAR-10 · [${activeClass.id}] ${
                        lang === 'uz' ? activeClass.nameUz : activeClass.nameEn
                      }`}
                </p>
                <div className="mt-1 flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  <p className="font-display truncate text-lg font-bold text-slate-900">
                    {lang === 'uz'
                      ? CIFAR_CLASSES[predictions[0].classId].nameUz
                      : CIFAR_CLASSES[predictions[0].classId].nameEn}
                  </p>
                </div>
                <p className="mt-0.5 font-mono text-xs text-emerald-700 tabular-nums">
                  Softmax: {(predictions[0].probability * 100).toFixed(1)}%
                </p>
              </div>
            </div>

            {/* Top-5 Probability Bars */}
            <div className="mt-5 border-t border-slate-100 pt-4">
              <div className="mb-3 flex items-center gap-1.5 text-xs font-medium text-slate-600">
                <Sparkles className="h-3.5 w-3.5 text-sky-600" />
                <span>{t.topPreds}</span>
              </div>
              <div className="space-y-2.5">
                {predictions.slice(0, 5).map((pred, idx) => {
                  const cls = CIFAR_CLASSES[pred.classId];
                  const pct = pred.probability * 100;
                  return (
                    <div key={pred.classId}>
                      <div className="flex items-center justify-between text-xs">
                        <span className={idx === 0 ? 'font-semibold text-slate-900' : 'text-slate-600'}>
                          {lang === 'uz' ? cls.nameUz : cls.nameEn}
                        </span>
                        <span className="font-mono text-slate-700 tabular-nums">
                          {pct.toFixed(1)}%
                        </span>
                      </div>
                      <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            idx === 0 ? 'bg-sky-600' : 'bg-slate-400'
                          }`}
                          style={{ width: `${Math.max(2, pct)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
