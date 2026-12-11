import { useEffect, useMemo, useState } from 'react';
import { Code2, Play } from 'lucide-react';
import { ArchitectureStage } from './components/ArchitectureStage';
import { CodeStage } from './components/CodeStage';
import { DatasetStage } from './components/DatasetStage';
import { EvaluationStage } from './components/EvaluationStage';
import { Header } from './components/Header';
import { TrainingStage } from './components/TrainingStage';
import { CIFAR_CLASSES } from './data/cifarClasses';
import { LabConfig, Language } from './types/ml';
import {
  DEFAULT_CONFIG,
  getParameterSummary,
  simulateTrainingHistory,
} from './utils/trainingEngine';

const PHOTO_SAMPLES = CIFAR_CLASSES.filter((c) => Boolean(c.imageUrl));

export default function App() {
  const [lang, setLang] = useState<Language>('uz');
  const [config, setConfig] = useState<LabConfig>(DEFAULT_CONFIG);
  const [selectedClassId, setSelectedClassId] = useState<number>(0);
  const [completedEpochs, setCompletedEpochs] = useState<number>(5);
  const [isRunning, setIsRunning] = useState<boolean>(false);

  const history = useMemo(() => simulateTrainingHistory(config), [config]);
  const paramSummary = useMemo(() => getParameterSummary(config.freezeBase), [config.freezeBase]);
  const latestRecord = history[Math.min(completedEpochs, history.length) - 1];

  useEffect(() => {
    if (!isRunning) return;
    if (completedEpochs >= config.epochs) {
      setIsRunning(false);
      return;
    }

    const timer = window.setTimeout(() => {
      setCompletedEpochs((prev) => Math.min(config.epochs, prev + 1));
    }, 650);

    return () => window.clearTimeout(timer);
  }, [isRunning, completedEpochs, config.epochs]);

  const handleUpdateConfig = (partial: Partial<LabConfig>) => {
    setConfig((prev) => {
      const next = { ...prev, ...partial };
      setCompletedEpochs((curr) => Math.min(curr, next.epochs));
      return next;
    });
  };

  const handleStartTrainingFromHeader = () => {
    const el = document.getElementById('training');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
    setCompletedEpochs(0);
    setIsRunning(true);
  };

  const handlePlayPause = () => {
    if (isRunning) {
      setIsRunning(false);
      return;
    }
    if (completedEpochs >= config.epochs) {
      setCompletedEpochs(0);
    }
    setIsRunning(true);
  };

  const handleStep = () => {
    if (completedEpochs < config.epochs) {
      setCompletedEpochs((prev) => prev + 1);
    }
  };

  const handleReset = () => {
    setIsRunning(false);
    setCompletedEpochs(0);
  };

  const applyPreset = (preset: 'standard' | 'overfit' | 'highres') => {
    setIsRunning(false);
    if (preset === 'standard') {
      setConfig(DEFAULT_CONFIG);
      setCompletedEpochs(DEFAULT_CONFIG.epochs);
    } else if (preset === 'overfit') {
      setConfig({
        ...DEFAULT_CONFIG,
        freezeBase: false,
        dropoutRate: 0.0,
        learningRate: 0.005,
        epochs: 8,
      });
      setCompletedEpochs(8);
    } else {
      setConfig({
        ...DEFAULT_CONFIG,
        trainSize: 4000,
        testSize: 800,
        imgSize: 160,
        dropoutRate: 0.25,
        epochs: 7,
      });
      setCompletedEpochs(7);
    }
  };

  const t =
    lang === 'uz'
      ? {
          kicker: 'MobileNetV2 · ImageNet · CIFAR-10 · 10 sinf',
          title: "MobileNetV2 bilan Transfer Learning amaliy laboratoriyasi",
          subtitle:
            "Oldindan o'rgatilgan MobileNetV2 modelini CIFAR-10 tasvirlariga moslashtirish jarayonini real vaqtda sinab ko'ring: preprotsessingdan tortib qatlamlarni muzlatish va aniqlikni baholashgacha.",
          startBtn: "O'qitishni ishga tushirish",
          codeBtn: "Python kodni ko'rish",
          presetLabel: 'Tayyor ssenariylar:',
          presetStd: 'Standart (Muzlatilgan)',
          presetOverfit: 'Overfitting misoli',
          presetHigh: 'Yuqori aniqlik (160×160)',
          kpiTrain: "O'qitish namunalari",
          kpiParams: "O'qitiladigan parametrlar",
          kpiAcc: "Test to'plami aniqligi",
          kpiEpochs: 'Epoxalar',
          footerText: "TransferLab · MobileNetV2 va CIFAR-10 o'quv laboratoriyasi",
        }
      : {
          kicker: 'MobileNetV2 · ImageNet · CIFAR-10 · 10 Classes',
          title: 'Interactive Transfer Learning Lab with MobileNetV2',
          subtitle:
            'Explore every stage of adapting pre-trained MobileNetV2 to CIFAR-10: tensor resizing and normalization, weight freezing, epoch convergence, and confusion matrix evaluation.',
          startBtn: 'Run Training',
          codeBtn: 'View Python Code',
          presetLabel: 'Quick presets:',
          presetStd: 'Standard (Frozen)',
          presetOverfit: 'Overfitting Demo',
          presetHigh: 'High Accuracy (160×160)',
          kpiTrain: 'Training Samples',
          kpiParams: 'Trainable Params',
          kpiAcc: 'Test Accuracy',
          kpiEpochs: 'Epochs',
          footerText: 'TransferLab · MobileNetV2 & CIFAR-10 Interactive Workbench',
        };

  return (
    <div id="top" className="min-h-screen bg-slate-50 text-slate-900">
      <Header lang={lang} onStartTraining={handleStartTrainingFromHeader} />

      <main>
        {/* Hero Split */}
        <section className="border-b border-slate-200 bg-slate-50 py-12 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-10 lg:grid-cols-12 items-stretch">
              {/* Left 7 cols */}
              <div className="lg:col-span-7 flex flex-col justify-between">
                <div>
                  {/* Unboxed metadata + workspace language switch */}
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <p className="font-mono text-xs font-medium text-slate-500">{t.kicker}</p>

                    <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 text-xs">
                      <button
                        type="button"
                        onClick={() => setLang('uz')}
                        className={`rounded-md px-2.5 py-1 font-medium transition-colors cursor-pointer ${
                          lang === 'uz'
                            ? 'bg-slate-900 text-white'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        O'zbekcha
                      </button>
                      <button
                        type="button"
                        onClick={() => setLang('en')}
                        className={`rounded-md px-2.5 py-1 font-medium transition-colors cursor-pointer ${
                          lang === 'en'
                            ? 'bg-slate-900 text-white'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        English
                      </button>
                    </div>
                  </div>

                  <h1 className="font-display mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-[2.65rem] lg:leading-[1.15] text-balance">
                    {t.title}
                  </h1>

                  <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
                    {t.subtitle}
                  </p>

                  {/* Primary + Secondary CTAs */}
                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={handleStartTrainingFromHeader}
                      className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-sky-700 whitespace-nowrap cursor-pointer"
                    >
                      <Play className="h-4 w-4" />
                      {t.startBtn}
                    </button>
                    <a
                      href="#code"
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap"
                    >
                      <Code2 className="h-4 w-4 text-slate-500" />
                      {t.codeBtn}
                    </a>
                  </div>
                </div>

                {/* Preset Scenarios */}
                <div className="mt-8 border-t border-slate-200 pt-5">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-medium text-slate-500 mr-1">{t.presetLabel}</span>
                    <button
                      type="button"
                      onClick={() => applyPreset('standard')}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-medium text-slate-700 hover:border-sky-500 hover:text-sky-700 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {t.presetStd}
                    </button>
                    <button
                      type="button"
                      onClick={() => applyPreset('overfit')}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-medium text-slate-700 hover:border-amber-500 hover:text-amber-700 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {t.presetOverfit}
                    </button>
                    <button
                      type="button"
                      onClick={() => applyPreset('highres')}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-medium text-slate-700 hover:border-emerald-500 hover:text-emerald-700 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {t.presetHigh}
                    </button>
                  </div>
                </div>
              </div>

              {/* Right 5 cols: Interactive CIFAR-10 Visual Mosaic */}
              <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-4">
                <div className="grid grid-cols-3 gap-2.5 h-full">
                  {PHOTO_SAMPLES.map((sample) => {
                    const isActive = sample.id === selectedClassId;
                    return (
                      <button
                        key={sample.id}
                        type="button"
                        onClick={() => setSelectedClassId(sample.id)}
                        className={`group relative overflow-hidden rounded-xl border text-left transition-all cursor-pointer ${
                          isActive
                            ? 'border-sky-600 ring-2 ring-sky-600/20'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <img
                          src={sample.imageUrl}
                          alt={lang === 'uz' ? sample.nameUz : sample.nameEn}
                          referrerPolicy="no-referrer"
                          className="aspect-square h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                        />
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 via-slate-950/35 to-transparent px-2.5 py-2">
                          <span className="block truncate text-xs font-medium text-white">
                            {lang === 'uz' ? sample.nameUz : sample.nameEn}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* 4-column KPI Strip below Hero Split */}
            <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
              <div className="rounded-xl border border-slate-200 bg-white px-5 py-4">
                <span className="text-xs font-medium text-slate-500">{t.kpiTrain}</span>
                <p className="font-display mt-1 text-2xl font-bold text-slate-900 tabular-nums">
                  {config.trainSize.toLocaleString()}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white px-5 py-4">
                <span className="text-xs font-medium text-slate-500">{t.kpiParams}</span>
                <p className="font-display mt-1 text-2xl font-bold text-slate-900 tabular-nums">
                  {paramSummary.trainableParams.toLocaleString()}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white px-5 py-4">
                <span className="text-xs font-medium text-slate-500">{t.kpiAcc}</span>
                <p className="font-display mt-1 text-2xl font-bold text-emerald-700 tabular-nums">
                  {latestRecord ? `${(latestRecord.valAcc * 100).toFixed(2)}%` : '—'}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white px-5 py-4">
                <span className="text-xs font-medium text-slate-500">{t.kpiEpochs}</span>
                <p className="font-display mt-1 text-2xl font-bold text-slate-900 tabular-nums">
                  {completedEpochs} / {config.epochs}
                </p>
              </div>
            </div>
          </div>
        </section>

        <DatasetStage
          config={config}
          lang={lang}
          selectedClassId={selectedClassId}
          onSelectClass={setSelectedClassId}
          onUpdateConfig={handleUpdateConfig}
        />

        <ArchitectureStage
          config={config}
          lang={lang}
          onUpdateConfig={handleUpdateConfig}
        />

        <TrainingStage
          config={config}
          lang={lang}
          history={history}
          completedEpochs={completedEpochs}
          isRunning={isRunning}
          onPlayPause={handlePlayPause}
          onStep={handleStep}
          onReset={handleReset}
          onUpdateConfig={handleUpdateConfig}
        />

        <EvaluationStage
          config={config}
          lang={lang}
          latestRecord={latestRecord}
          selectedClassId={selectedClassId}
          onSelectClass={setSelectedClassId}
        />

        <CodeStage config={config} lang={lang} />
      </main>

      <footer className="border-t border-slate-200 bg-slate-50 py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <span>{t.footerText}</span>
          <span className="font-mono">MobileNetV2 (96×96×3) · Adam · Sparse Categorical Crossentropy</span>
        </div>
      </footer>
    </div>
  );
}
