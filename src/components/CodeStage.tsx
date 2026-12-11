import { useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { LabConfig, Language } from '../types/ml';
import { generatePythonScript } from '../utils/trainingEngine';

interface CodeStageProps {
  config: LabConfig;
  lang: Language;
}

type CodeSection = 'all' | 'data' | 'model' | 'train';

export function CodeStage({ config, lang }: CodeStageProps) {
  const [copied, setCopied] = useState(false);
  const [section, setSection] = useState<CodeSection>('all');

  const fullCode = generatePythonScript(config);
  const lines = fullCode.split('\n');

  const filteredCode = (() => {
    if (section === 'all') return fullCode;
    if (section === 'data') return lines.slice(0, 21).join('\n');
    if (section === 'model') return lines.slice(22, 39).join('\n');
    return lines.slice(40).join('\n');
  })();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(filteredCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([fullCode], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mobilenetv2_cifar10_transfer.py';
    a.click();
    URL.revokeObjectURL(url);
  };

  const t =
    lang === 'uz'
      ? {
          kicker: 'Jonli Python skripti · transfer_learning.py',
          heading: 'Sozlamalaringiz bilan sinxronlashgan TensorFlow / Keras kodi',
          desc: "Yuqoridagi barcha slayder va tugmalardagi o'zgarishlar (IMG_SIZE, batch, trainable, Dropout, epochs) shu kodga avtomatik yoziladi.",
          copy: copied ? 'Nusxalandi' : 'Nusxa olish',
          download: '.py yuklab olish',
          tabAll: 'To‘liq kod',
          tabData: '1. Ma’lumotlar',
          tabModel: '2–3. Model',
          tabTrain: '4–5. O‘qitish',
        }
      : {
          kicker: 'Live Python Script · transfer_learning.py',
          heading: 'TensorFlow / Keras code synchronized with your lab settings',
          desc: 'Every parameter change above (IMG_SIZE, batch size, trainable flag, Dropout, epochs) updates this runnable script immediately.',
          copy: copied ? 'Copied' : 'Copy Code',
          download: 'Download .py',
          tabAll: 'Full Script',
          tabData: '1. Dataset',
          tabModel: '2–3. Model',
          tabTrain: '4–5. Train & Eval',
        };

  return (
    <section id="code" className="scroll-mt-20 bg-white py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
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
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap cursor-pointer"
            >
              {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
              {t.copy}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-800 whitespace-nowrap cursor-pointer"
            >
              <Download className="h-4 w-4" />
              {t.download}
            </button>
          </div>
        </div>

        {/* Code Filter Bar */}
        <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-slate-950">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-slate-900 px-4 py-2.5">
            <div className="flex items-center gap-1">
              {(
                [
                  ['all', t.tabAll],
                  ['data', t.tabData],
                  ['model', t.tabModel],
                  ['train', t.tabTrain],
                ] as [CodeSection, string][]
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSection(key)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    section === key
                      ? 'bg-slate-800 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <span className="font-mono text-xs text-slate-400 tabular-nums">
              Python 3 · TensorFlow 2.x
            </span>
          </div>

          <pre className="overflow-x-auto p-5 text-xs leading-6 text-slate-200">
            <code>
              {filteredCode.split('\n').map((line, i) => {
                const isComment = line.trim().startsWith('#');
                return (
                  <div key={i} className="flex">
                    <span className="mr-5 w-6 select-none text-right font-mono text-slate-600 tabular-nums">
                      {i + 1}
                    </span>
                    <span className={isComment ? 'text-sky-400' : 'text-slate-100'}>{line}</span>
                  </div>
                );
              })}
            </code>
          </pre>
        </div>
      </div>
    </section>
  );
}
