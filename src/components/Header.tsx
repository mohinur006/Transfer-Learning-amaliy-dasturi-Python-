import { Language } from '../types/ml';

interface HeaderProps {
  lang: Language;
  onStartTraining: () => void;
}

export function Header({ lang, onStartTraining }: HeaderProps) {
  const labels =
    lang === 'uz'
      ? {
          data: "Ma'lumotlar",
          arch: 'Arxitektura',
          train: "O'qitish",
          eval: 'Baholash',
          code: 'Python kod',
          cta: "O'qitishni boshlash",
        }
      : {
          data: 'Dataset',
          arch: 'Architecture',
          train: 'Training',
          eval: 'Evaluation',
          code: 'Python Code',
          cta: 'Start Training',
        };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Zone 1: Single-element brand wordmark */}
        <a
          href="#top"
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
        >
          TransferLab
        </a>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
          <a
            href="#dataset"
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {labels.data}
          </a>
          <a
            href="#architecture"
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {labels.arch}
          </a>
          <a
            href="#training"
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {labels.train}
          </a>
          <a
            href="#evaluation"
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {labels.eval}
          </a>
          <a
            href="#code"
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {labels.code}
          </a>
        </nav>

        {/* Zone 3: 1 primary CTA */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onStartTraining}
            className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {labels.cta}
          </button>
        </div>
      </div>
    </header>
  );
}
