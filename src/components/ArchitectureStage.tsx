import { useState } from 'react';
import { ArrowDown, Flame, Layers, Lock, Snowflake } from 'lucide-react';
import { LabConfig, Language, LayerId } from '../types/ml';
import { getLayerSpecs, getParameterSummary } from '../utils/trainingEngine';

interface ArchitectureStageProps {
  config: LabConfig;
  lang: Language;
  onUpdateConfig: (partial: Partial<LabConfig>) => void;
}

export function ArchitectureStage({ config, lang, onUpdateConfig }: ArchitectureStageProps) {
  const [selectedLayer, setSelectedLayer] = useState<LayerId>('mobilenet');
  const layers = getLayerSpecs(config);
  const summary = getParameterSummary(config.freezeBase);
  const activeSpec = layers.find((l) => l.id === selectedLayer) ?? layers[1];

  // Deterministic 24-node visualization for Dropout masking
  const dropoutNodes = Array.from({ length: 24 }, (_, idx) => {
    const threshold = ((idx * 7 + 3) % 24) / 24;
    return threshold < config.dropoutRate;
  });

  const t =
    lang === 'uz'
      ? {
          kicker: '2–3-bosqich · Transfer Learning Arxitekturasi',
          heading: 'MobileNetV2 asosini muzlatish va yangi tasniflash boshi',
          desc: "ImageNet'da o'qitilgan bazaviy qatlamlarning vaznlarini muzlatib (trainable = False), faqat oxirgi 10 sinfli Dense qatlamini o'qitamiz.",
          freezeBtn: 'Bazaviy vaznlarni muzlatish (False)',
          unfreezeBtn: 'Fine-tuning uchun ochish (True)',
          frozenState: 'Muzlatilgan',
          trainableState: "O'qitiladi",
          totalLabel: 'Jami parametrlar',
          trainableLabel: "O'qitiladigan",
          nonTrainableLabel: 'Muzlatilgan',
          dropoutLabel: 'Dropout koeffitsiyenti',
          dropoutMaskHint: "O'qitishda tasodifiy o'chirilgan neyronlar (24 ta namuna)",
          shapeFlow: 'Tensor shakli',
          paramsTitle: 'Parametrlar taqsimoti',
        }
      : {
          kicker: 'Stage 2–3 · Transfer Learning Architecture',
          heading: 'Freezing MobileNetV2 backbone and adding custom classification head',
          desc: 'We freeze the pre-trained ImageNet weights (trainable = False) and train only our lightweight 10-class head.',
          freezeBtn: 'Freeze Base Weights (False)',
          unfreezeBtn: 'Unfreeze for Fine-Tuning (True)',
          frozenState: 'Frozen',
          trainableState: 'Trainable',
          totalLabel: 'Total Params',
          trainableLabel: 'Trainable',
          nonTrainableLabel: 'Non-trainable',
          dropoutLabel: 'Dropout Rate',
          dropoutMaskHint: 'Randomly dropped neurons during training (24-node sample)',
          shapeFlow: 'Tensor Shape',
          paramsTitle: 'Parameter Breakdown',
        };

  return (
    <section id="architecture" className="scroll-mt-20 border-b border-slate-200 bg-slate-50 py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <p className="text-sm font-medium text-sky-700">{t.kicker}</p>
            <h2 className="font-display mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl text-balance">
              {t.heading}
            </h2>
            <p className="mt-2.5 text-base leading-relaxed text-slate-600">{t.desc}</p>
          </div>

          {/* Freeze / Unfreeze Segmented Toggle */}
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shrink-0 self-start lg:self-auto">
            <button
              type="button"
              onClick={() => onUpdateConfig({ freezeBase: true })}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                config.freezeBase
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Snowflake className="h-3.5 w-3.5" />
              {t.freezeBtn}
            </button>
            <button
              type="button"
              onClick={() => onUpdateConfig({ freezeBase: false })}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                !config.freezeBase
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Flame className="h-3.5 w-3.5" />
              {t.unfreezeBtn}
            </button>
          </div>
        </div>

        {/* Two-zone sandbox */}
        <div className="mt-8 grid gap-8 lg:grid-cols-12 items-start">
          {/* Left 7 cols: Interactive Sequential Stack */}
          <div className="lg:col-span-7 space-y-2.5">
            {layers.map((layer, index) => {
              const isSelected = layer.id === selectedLayer;
              const isFrozenLayer = layer.id === 'mobilenet' && config.freezeBase;
              const isTrainableLayer =
                layer.id === 'dense' || (layer.id === 'mobilenet' && !config.freezeBase);

              return (
                <div key={layer.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedLayer(layer.id)}
                    className={`w-full rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-sky-600 bg-white shadow-sm'
                        : 'border-slate-200 bg-white/80 hover:border-slate-300 hover:bg-white'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-xs font-medium text-slate-400 tabular-nums">
                          0{index + 1}
                        </span>
                        <span className="font-display text-sm font-semibold text-slate-900">
                          {lang === 'uz' ? layer.titleUz : layer.titleEn}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 text-xs">
                        {isFrozenLayer && (
                          <span className="inline-flex items-center gap-1 font-medium text-sky-700">
                            <Lock className="h-3.5 w-3.5" />
                            {t.frozenState}
                          </span>
                        )}
                        {isTrainableLayer && (
                          <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                            <Flame className="h-3.5 w-3.5" />
                            {t.trainableState}
                          </span>
                        )}
                        <span className="font-mono text-slate-500 tabular-nums">
                          {layer.outputShape}
                        </span>
                      </div>
                    </div>

                    <p className="mt-1.5 truncate font-mono text-xs text-slate-500">
                      {layer.kerasLine}
                    </p>
                  </button>

                  {index < layers.length - 1 && (
                    <div className="flex justify-center py-1 text-slate-300" aria-hidden="true">
                      <ArrowDown className="h-4 w-4" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Right 5 cols: Active Layer Inspector + Dropout + Parameter Math */}
          <div className="lg:col-span-5 space-y-6">
            {/* Selected Layer Details */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex items-center gap-2 text-xs font-medium text-sky-700">
                <Layers className="h-4 w-4" />
                <span>{t.shapeFlow}</span>
              </div>
              <h3 className="font-display mt-1.5 text-lg font-bold text-slate-900">
                {lang === 'uz' ? activeSpec.titleUz : activeSpec.titleEn}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {lang === 'uz' ? activeSpec.descriptionUz : activeSpec.descriptionEn}
              </p>

              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 text-xs">
                <div>
                  <span className="text-slate-500">Input Shape</span>
                  <p className="mt-0.5 font-mono font-semibold text-slate-900 tabular-nums">
                    {activeSpec.inputShape}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">Output Shape</span>
                  <p className="mt-0.5 font-mono font-semibold text-sky-700 tabular-nums">
                    {activeSpec.outputShape}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">{t.trainableLabel}</span>
                  <p className="mt-0.5 font-mono font-semibold text-emerald-700 tabular-nums">
                    {activeSpec.trainableParams.toLocaleString()}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">{t.nonTrainableLabel}</span>
                  <p className="mt-0.5 font-mono font-semibold text-slate-700 tabular-nums">
                    {activeSpec.nonTrainableParams.toLocaleString()}
                  </p>
                </div>
              </div>
            </div>

            {/* Interactive Dropout Regulator */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="dropout-slider" className="font-semibold text-slate-900">
                  {t.dropoutLabel}
                </label>
                <span className="font-mono font-semibold text-sky-700 tabular-nums">
                  {config.dropoutRate.toFixed(2)} ({Math.round(config.dropoutRate * 100)}%)
                </span>
              </div>
              <input
                id="dropout-slider"
                type="range"
                min={0}
                max={0.6}
                step={0.05}
                value={config.dropoutRate}
                onChange={(e) => onUpdateConfig({ dropoutRate: Number(e.target.value) })}
                className="lab-slider mt-3 w-full"
              />
              <p className="mt-3 text-xs text-slate-500">{t.dropoutMaskHint}</p>
              <div className="mt-2.5 grid grid-cols-12 gap-1.5">
                {dropoutNodes.map((isDropped, idx) => (
                  <div
                    key={idx}
                    title={isDropped ? 'Dropped (0)' : 'Active (1)'}
                    className={`h-4 rounded-sm transition-colors ${
                      isDropped
                        ? 'border border-slate-300 bg-slate-100'
                        : 'bg-sky-600'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Total Parameter Summary */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h4 className="text-xs font-semibold text-slate-900">{t.paramsTitle}</h4>
              <dl className="mt-3 space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <dt className="text-slate-600">{t.totalLabel}</dt>
                  <dd className="font-mono font-semibold text-slate-900 tabular-nums">
                    {summary.totalParams.toLocaleString()}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-emerald-700">{t.trainableLabel}</dt>
                  <dd className="font-mono font-semibold text-emerald-700 tabular-nums">
                    {summary.trainableParams.toLocaleString()}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-sky-700">{t.nonTrainableLabel}</dt>
                  <dd className="font-mono font-semibold text-sky-700 tabular-nums">
                    {summary.nonTrainableParams.toLocaleString()}
                  </dd>
                </div>
              </dl>

              {/* Proportional bar */}
              <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-sky-100">
                <div
                  className="h-full bg-emerald-600 transition-all duration-200"
                  style={{
                    width: `${Math.max(1.5, (summary.trainableParams / summary.totalParams) * 100)}%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
