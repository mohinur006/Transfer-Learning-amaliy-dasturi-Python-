import { AlertTriangle, CheckCircle2, Pause, Play, RotateCcw, StepForward } from 'lucide-react';
import { EpochRecord, LabConfig, Language, OptimizerType } from '../types/ml';

interface TrainingStageProps {
  config: LabConfig;
  lang: Language;
  history: EpochRecord[];
  completedEpochs: number;
  isRunning: boolean;
  onPlayPause: () => void;
  onStep: () => void;
  onReset: () => void;
  onUpdateConfig: (partial: Partial<LabConfig>) => void;
}

export function TrainingStage({
  config,
  lang,
  history,
  completedEpochs,
  isRunning,
  onPlayPause,
  onStep,
  onReset,
  onUpdateConfig,
}: TrainingStageProps) {
  const visibleHistory = history.slice(0, completedEpochs);
  const latest = visibleHistory[visibleHistory.length - 1];

  const overfitGap = latest ? latest.trainAcc - latest.valAcc : 0;
  const isOverfitting = latest
    ? overfitGap > 0.14 || (visibleHistory.length >= 3 && latest.valLoss > visibleHistory[visibleHistory.length - 2].valLoss + 0.08)
    : false;

  const t =
    lang === 'uz'
      ? {
          kicker: "4-bosqich · Kompilyatsiya va O'qitish (model.fit)",
          heading: "Epoxa bo'yicha o'qitish jarayoni va konvergensiya",
          desc: "Adam optimizatori va sparse_categorical_crossentropy funksiyasi yordamida o'qitish hamda tekshiruv (validation) egri chiziqlarini kuzating.",
          play: isRunning ? 'Pauza' : completedEpochs >= config.epochs ? "Qayta o'qitish" : "O'qitishni boshlash",
          step: '1 Epoxa',
          reset: 'Tiklash',
          epochsLabel: 'Epoxalar soni (epochs)',
          optimizerLabel: 'Optimizator',
          lrLabel: 'Learning Rate',
          accChart: 'Aniqlik (Accuracy)',
          lossChart: "Yo'qotish (Loss)",
          trainLine: "O'qitish (train)",
          valLine: 'Tekshiruv (val)',
          statusHealthy: 'Barqaror konvergensiya',
          statusOverfit: 'Overfitting xavfi aniqlandi',
          overfitNote:
            "Train va Validation aniqligi orasidagi farq kattalashmoqda. base_model.trainable = False yoki Dropout(0.2+) tavsiya etiladi.",
          healthyNote:
            "Model yangi tasvirlarga yaxshi umumlashmoqda (train va val egri chiziqlari yaqin).",
          emptyChart: "O'qitishni boshlash tugmasini bosing — epoxa natijalari shu yerda chiziladi.",
          colEpoch: 'Epoxa',
          colTrainLoss: 'Train Loss',
          colTrainAcc: 'Train Acc',
          colValLoss: 'Val Loss',
          colValAcc: 'Val Acc',
          colTime: 'Vaqt',
        }
      : {
          kicker: 'Stage 4 · Compile & Fit (model.fit)',
          heading: 'Epoch-by-epoch training simulation and convergence',
          desc: 'Observe training and validation curves under Adam / RMSprop / SGD and sparse_categorical_crossentropy.',
          play: isRunning ? 'Pause' : completedEpochs >= config.epochs ? 'Retrain' : 'Start Training',
          step: '+1 Epoch',
          reset: 'Reset',
          epochsLabel: 'Epochs',
          optimizerLabel: 'Optimizer',
          lrLabel: 'Learning Rate',
          accChart: 'Accuracy',
          lossChart: 'Loss',
          trainLine: 'Train',
          valLine: 'Validation',
          statusHealthy: 'Healthy convergence',
          statusOverfit: 'Overfitting risk detected',
          overfitNote:
            'Validation loss is diverging from training accuracy. Consider freezing base_model or increasing Dropout.',
          healthyNote: 'Model generalizes smoothly across unseen validation samples.',
          emptyChart: 'Press Start Training to plot epoch-by-epoch loss and accuracy curves.',
          colEpoch: 'Epoch',
          colTrainLoss: 'Train Loss',
          colTrainAcc: 'Train Acc',
          colValLoss: 'Val Loss',
          colValAcc: 'Val Acc',
          colTime: 'Time',
        };

  return (
    <section id="training" className="scroll-mt-20 border-b border-slate-200 bg-white py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header + Playback Bar */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-sky-700">{t.kicker}</p>
            <h2 className="font-display mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl text-balance">
              {t.heading}
            </h2>
            <p className="mt-2.5 text-base leading-relaxed text-slate-600">{t.desc}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onPlayPause}
              className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-sky-700 whitespace-nowrap cursor-pointer"
            >
              {isRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {t.play}
            </button>
            <button
              type="button"
              onClick={onStep}
              disabled={isRunning || completedEpochs >= config.epochs}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-45 whitespace-nowrap cursor-pointer disabled:cursor-not-allowed"
            >
              <StepForward className="h-4 w-4" />
              {t.step}
            </button>
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              {t.reset}
            </button>
          </div>
        </div>

        {/* Hyperparameter Strip */}
        <div className="mt-8 grid gap-5 rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:grid-cols-3">
          {/* Epochs */}
          <div>
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="epochs-slider" className="font-medium text-slate-700">
                {t.epochsLabel}
              </label>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {completedEpochs} / {config.epochs}
              </span>
            </div>
            <input
              id="epochs-slider"
              type="range"
              min={3}
              max={12}
              step={1}
              value={config.epochs}
              onChange={(e) => onUpdateConfig({ epochs: Number(e.target.value) })}
              className="lab-slider mt-2.5 w-full"
            />
          </div>

          {/* Optimizer */}
          <div>
            <span className="block text-xs font-medium text-slate-700">{t.optimizerLabel}</span>
            <div className="mt-2 grid grid-cols-3 gap-1 rounded-lg bg-slate-200/70 p-1">
              {(['adam', 'rmsprop', 'sgd'] as OptimizerType[]).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => onUpdateConfig({ optimizer: opt })}
                  className={`rounded-md py-1 font-mono text-xs font-medium uppercase transition-colors cursor-pointer ${
                    config.optimizer === opt
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          {/* Learning Rate */}
          <div>
            <span className="block text-xs font-medium text-slate-700">{t.lrLabel}</span>
            <div className="mt-2 grid grid-cols-3 gap-1 rounded-lg bg-slate-200/70 p-1">
              {[0.0001, 0.001, 0.005].map((lr) => (
                <button
                  key={lr}
                  type="button"
                  onClick={() => onUpdateConfig({ learningRate: lr })}
                  className={`rounded-md py-1 font-mono text-xs font-medium transition-colors tabular-nums cursor-pointer ${
                    config.learningRate === lr
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {lr}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Status Feedback Banner (always icon + text, never color-only) */}
        {latest && (
          <div
            className={`mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border px-4 py-3 text-sm ${
              isOverfitting
                ? 'border-amber-300 bg-amber-50 text-amber-950'
                : 'border-emerald-200 bg-emerald-50 text-emerald-950'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {isOverfitting ? (
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              ) : (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
              )}
              <div>
                <span className="font-semibold">
                  {isOverfitting ? t.statusOverfit : t.statusHealthy}
                </span>
                <span className="mx-2 text-slate-400" aria-hidden="true">
                  ·
                </span>
                <span className="text-slate-700">
                  {isOverfitting ? t.overfitNote : t.healthyNote}
                </span>
              </div>
            </div>
            <span className="font-mono text-xs font-semibold tabular-nums">
              val_accuracy = {(latest.valAcc * 100).toFixed(2)}%
            </span>
          </div>
        )}

        {/* Dual SVG Charts */}
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <MetricLineChart
            title={t.accChart}
            trainLabel={t.trainLine}
            valLabel={t.valLine}
            emptyText={t.emptyChart}
            totalEpochs={config.epochs}
            series={visibleHistory.map((r) => ({
              epoch: r.epoch,
              train: r.trainAcc * 100,
              val: r.valAcc * 100,
            }))}
            minY={0}
            maxY={100}
            unit="%"
          />
          <MetricLineChart
            title={t.lossChart}
            trainLabel={t.trainLine}
            valLabel={t.valLine}
            emptyText={t.emptyChart}
            totalEpochs={config.epochs}
            series={visibleHistory.map((r) => ({
              epoch: r.epoch,
              train: r.trainLoss,
              val: r.valLoss,
            }))}
            minY={0}
            maxY={2.5}
            unit=""
          />
        </div>

        {/* Epoch Tabular Log */}
        <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="px-4 py-3 font-semibold">{t.colEpoch}</th>
                <th className="px-4 py-3 font-semibold">{t.colTrainLoss}</th>
                <th className="px-4 py-3 font-semibold">{t.colTrainAcc}</th>
                <th className="px-4 py-3 font-semibold">{t.colValLoss}</th>
                <th className="px-4 py-3 font-semibold">{t.colValAcc}</th>
                <th className="px-4 py-3 font-semibold">{t.colTime}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
              {visibleHistory.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-6 text-center font-sans text-slate-500">
                    {t.emptyChart}
                  </td>
                </tr>
              ) : (
                visibleHistory.map((row) => (
                  <tr key={row.epoch} className="hover:bg-slate-50/80">
                    <td className="px-4 py-2.5 font-semibold text-slate-900">
                      {row.epoch} / {config.epochs}
                    </td>
                    <td className="px-4 py-2.5 text-slate-700">{row.trainLoss.toFixed(4)}</td>
                    <td className="px-4 py-2.5 font-semibold text-sky-700">
                      {(row.trainAcc * 100).toFixed(2)}%
                    </td>
                    <td className="px-4 py-2.5 text-slate-700">{row.valLoss.toFixed(4)}</td>
                    <td className="px-4 py-2.5 font-semibold text-emerald-700">
                      {(row.valAcc * 100).toFixed(2)}%
                    </td>
                    <td className="px-4 py-2.5 text-slate-500">{row.durationSec.toFixed(1)}s</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

interface ChartPoint {
  epoch: number;
  train: number;
  val: number;
}

function MetricLineChart({
  title,
  trainLabel,
  valLabel,
  emptyText,
  totalEpochs,
  series,
  minY,
  maxY,
  unit,
}: {
  title: string;
  trainLabel: string;
  valLabel: string;
  emptyText: string;
  totalEpochs: number;
  series: ChartPoint[];
  minY: number;
  maxY: number;
  unit: string;
}) {
  const width = 540;
  const height = 220;
  const padL = 44;
  const padR = 16;
  const padT = 16;
  const padB = 30;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const xPos = (epoch: number) =>
    padL + ((epoch - 1) / Math.max(1, totalEpochs - 1)) * plotW;
  const yPos = (val: number) => {
    const clamped = Math.min(maxY, Math.max(minY, val));
    return padT + plotH - ((clamped - minY) / (maxY - minY)) * plotH;
  };

  const trainPath = series
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${xPos(pt.epoch)} ${yPos(pt.train)}`)
    .join(' ');
  const valPath = series
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${xPos(pt.epoch)} ${yPos(pt.val)}`)
    .join(' ');

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => minY + t * (maxY - minY));

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-display text-sm font-semibold text-slate-900">{title}</h3>
        <div className="flex items-center gap-4 text-xs">
          <span className="inline-flex items-center gap-1.5 text-slate-700">
            <span className="h-0.5 w-4 bg-sky-600" />
            {trainLabel}
          </span>
          <span className="inline-flex items-center gap-1.5 text-slate-700">
            <span className="h-0.5 w-4 border-t-2 border-dashed border-emerald-600" />
            {valLabel}
          </span>
        </div>
      </div>

      {series.length === 0 ? (
        <div className="flex h-52 items-center justify-center text-center text-xs text-slate-500">
          {emptyText}
        </div>
      ) : (
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="mt-3 h-52 w-full overflow-visible"
          role="img"
          aria-label={title}
        >
          {/* Horizontal grid lines */}
          {yTicks.map((tick) => {
            const y = yPos(tick);
            return (
              <g key={tick}>
                <line
                  x1={padL}
                  y1={y}
                  x2={width - padR}
                  y2={y}
                  stroke="#e2e8f0"
                  strokeWidth="1"
                />
                <text
                  x={padL - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-400 font-mono text-[10px] tabular-nums"
                >
                  {unit === '%' ? `${Math.round(tick)}%` : tick.toFixed(2)}
                </text>
              </g>
            );
          })}

          {/* Epoch X ticks */}
          {Array.from({ length: totalEpochs }, (_, i) => i + 1).map((ep) => (
            <text
              key={ep}
              x={xPos(ep)}
              y={height - 6}
              textAnchor="middle"
              className="fill-slate-400 font-mono text-[10px] tabular-nums"
            >
              {ep}
            </text>
          ))}

          {/* Curves */}
          <path d={trainPath} fill="none" stroke="#0284c7" strokeWidth="2.5" strokeLinecap="round" />
          <path
            d={valPath}
            fill="none"
            stroke="#059669"
            strokeWidth="2.5"
            strokeDasharray="6 4"
            strokeLinecap="round"
          />

          {/* Data nodes */}
          {series.map((pt) => (
            <g key={pt.epoch}>
              <circle cx={xPos(pt.epoch)} cy={yPos(pt.train)} r="3.5" fill="#0284c7" />
              <circle cx={xPos(pt.epoch)} cy={yPos(pt.val)} r="3.5" fill="#059669" />
            </g>
          ))}
        </svg>
      )}
    </div>
  );
}
