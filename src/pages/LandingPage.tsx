import React from 'react';
import { useNavigate } from 'react-router-dom';

const LandingPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 text-slate-100">
      {/* Ambient gradient backdrop */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-32 -left-24 h-96 w-96 rounded-full bg-blue-600/30 blur-3xl" />
        <div className="absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-violet-600/30 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-indigo-500/20 blur-3xl" />
      </div>

      <main className="relative z-10 mx-auto flex max-w-5xl flex-col px-5 py-8 md:py-14">
        {/* Hero */}
        <header className="text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-medium tracking-wide text-slate-300 backdrop-blur">
            Research prototype
          </span>
          <h1 className="mt-6 bg-gradient-to-r from-sky-300 via-indigo-300 to-violet-300 bg-clip-text text-5xl font-extrabold tracking-tight text-transparent md:text-6xl">
            SenseAble
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-300 md:text-xl">
            Adapting, not deleting, sensory-rich text for diverse readers.
          </p>
        </header>

        <section aria-labelledby="walkthrough-notice" className="mx-auto mt-8 w-full max-w-4xl rounded-2xl border border-amber-300/40 bg-amber-400/10 p-5 sm:p-6">
          <h2 id="walkthrough-notice" className="text-lg font-semibold text-amber-100">
            Static walkthrough only. No live text generation.
          </h2>
          <p className="mt-2 leading-relaxed text-slate-100">
            Due to our organization’s policy of not running GPUs continuously, we provide this static walkthrough alongside the video.
            You can explore four examples prepared for simulated reader profiles.
            The tags and rewrites are precomputed. You cannot submit your own text here.
          </p>
          <p className="mt-2 text-sm text-slate-300">
            No account or personal information is required. The examples are not study participants’ records.
          </p>
        </section>

        <div className="mx-auto mt-5 grid w-full max-w-4xl gap-5 md:grid-cols-2">
          <a
            href="https://youtu.be/3ngxP4SJuBk"
            target="_blank"
            rel="noopener noreferrer"
            className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-blue-600 to-indigo-600 p-6 shadow-lg shadow-indigo-900/30 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-indigo-800/40"
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 text-white">
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7 4v16l13-8L7 4Z" />
                </svg>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-xs font-medium text-white">
                Video &middot; 2:00
              </span>
            </div>
            <h3 className="text-xl font-semibold text-white">See SenseAble in action</h3>
            <p className="mt-2 flex-1 leading-relaxed text-blue-50">
              Watch the two-minute demonstration of the research prototype.
            </p>
            <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-white">
              Watch on YouTube (opens in a new tab)
              <svg className="h-4 w-4 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
              </svg>
            </span>
          </a>

          <button
            type="button"
            onClick={() => navigate('/login')}
            className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.05] p-6 text-left backdrop-blur transition-all hover:-translate-y-0.5 hover:bg-white/[0.08]"
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-500/15 text-sky-300">
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
                </svg>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-xs font-medium text-slate-200">
                Supplementary walkthrough
              </span>
            </div>
            <span className="text-xl font-semibold text-white">Explore the saved examples</span>
            <span className="mt-2 flex-1 leading-relaxed text-slate-300">
              Choose a reader profile, inspect highlighted phrases, and compare gentle and full rewrites.
            </span>
            <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-sky-300">
              Choose an example
              <svg className="h-4 w-4 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
              </svg>
            </span>
          </button>
        </div>

        <footer className="mx-auto mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-slate-300">
          <a href="https://github.com/SenseAbleAI/codes" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-white">
            Offline reference code (MIT)
          </a>
          <span className="text-slate-700">·</span>
          <a href="https://github.com/SenseAbleAI/SenseAbleAI.github.io" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-white">
            Walkthrough source (Apache 2.0)
          </a>
        </footer>
      </main>
    </div>
  );
};

export default LandingPage;
