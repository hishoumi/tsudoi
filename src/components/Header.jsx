import { Lock, Palette, Unlock } from "lucide-react";
import { Button } from "./ui.jsx";

export default function Header({ isAdmin, themeOpen, pinOpen, onToggleTheme, onTogglePin, onLock }) {
  return (
    <header className="flex flex-col gap-3 border-b border-line pb-4 md:flex-row md:items-end md:justify-between">
      <div>
        <h1 className="flex flex-wrap items-baseline gap-x-2 text-xl font-bold tracking-tight text-accent">
          <span>
            <span className="text-accent2">~/</span>tsudoi<span className="caret" aria-hidden="true" />
          </span>
          <span className="text-xs font-normal text-dim">集い // brew & wfc log</span>
        </h1>
        <p className="mt-1 text-[11px] text-dim">curated wfc spots, parking intel & coffee archive</p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button className="text-accent2" aria-expanded={themeOpen} onClick={onToggleTheme}>
          <Palette size={13} /> theme & bg
        </Button>
        {isAdmin ? (
          <Button variant="outline2" onClick={onLock} title="kunci mode admin">
            <Unlock size={13} /> root active · lock
          </Button>
        ) : (
          <Button aria-expanded={pinOpen} onClick={onTogglePin}>
            <Lock size={13} /> sudo login
          </Button>
        )}
      </div>
    </header>
  );
}
