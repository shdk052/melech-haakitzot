import { CROWD_CUES, type CrowdCue } from '../utils/stageExtras';

interface CrowdSoundboardProps {
  onTriggerCue: (cue: CrowdCue) => void;
}

export function CrowdSoundboard({ onTriggerCue }: CrowdSoundboardProps) {
  return (
    <section
      aria-label="תגובות קהל חיות"
      className="flex flex-wrap items-center justify-between gap-2 px-1"
    >
      <span className="text-xs text-neutral-400 whitespace-nowrap shrink-0">
        תגובות קהל חיות:
      </span>
      <div className="flex flex-wrap items-center gap-1.5">
        {CROWD_CUES.map((cue) => (
          <button
            key={cue.id}
            type="button"
            onClick={() => onTriggerCue(cue)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#1A1A1A] border border-white/10 hover:border-[#FFD700]/60 hover:text-[#FFD700] text-xs font-medium text-neutral-200 active:scale-95 transition-all cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD700]"
          >
            <span aria-hidden="true">{cue.emoji}</span>
            <span>{cue.label}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
