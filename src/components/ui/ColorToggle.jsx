import { Wifi, Database, Sparkles } from 'lucide-react';

/**
 * ColorToggle — Interactive color-changing toggle button component.
 * Dynamically shifts vibrant gradients, border glow, and background tones
 * depending on active selection.
 */
export default function ColorToggle({ value, onChange, options }) {
  const isOptionA = value === (options?.[0]?.value || 'live');

  return (
    <div
      className={`relative inline-flex items-center rounded-2xl p-1.5 backdrop-blur-xl border transition-all duration-500 shadow-lg ${
        isOptionA
          ? 'bg-slate-950/80 border-cyan-500/40 shadow-cyan-950/50'
          : 'bg-slate-950/80 border-amber-400/40 shadow-amber-950/50'
      }`}
    >
      {/* Dynamic Color Aura Background Indicator */}
      <div
        className={`absolute top-1.5 bottom-1.5 rounded-xl transition-all duration-500 ease-out shadow-md ${
          isOptionA
            ? 'left-1.5 w-[calc(50%-6px)] bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 shadow-cyan-500/30'
            : 'left-[calc(50%+3px)] w-[calc(50%-6px)] bg-gradient-to-r from-amber-400 via-amber-500 to-purple-600 shadow-amber-500/30'
        }`}
      />

      {/* Option A (e.g. Live API) */}
      <button
        type="button"
        onClick={() => onChange(options?.[0]?.value || 'live')}
        className={`relative z-10 flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all duration-300 ${
          isOptionA ? 'text-slate-950 scale-[1.02]' : 'text-slate-400 hover:text-cyan-300'
        }`}
      >
        <Wifi className={`h-4 w-4 ${isOptionA ? 'text-slate-950 animate-pulse' : 'text-cyan-400'}`} />
        <span>{options?.[0]?.label || 'Live API'}</span>
      </button>

      {/* Option B (e.g. Mock Data) */}
      <button
        type="button"
        onClick={() => onChange(options?.[1]?.value || 'mock')}
        className={`relative z-10 flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all duration-300 ${
          !isOptionA ? 'text-slate-950 scale-[1.02]' : 'text-slate-400 hover:text-amber-300'
        }`}
      >
        <Database className={`h-4 w-4 ${!isOptionA ? 'text-slate-950' : 'text-amber-400'}`} />
        <span>{options?.[1]?.label || 'Mock Data'}</span>
      </button>
    </div>
  );
}
