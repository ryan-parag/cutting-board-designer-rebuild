import { useBoardStore } from '@/store/useBoardStore';
import type { BoardType } from '@/types/board';
import { NavLink } from './NavLink';
import { Button } from './ui/button';

export function BoardSettings() {
  const {
    config,
    setBoardType,
    setSourceBoardLength,
    setSourceBoardThickness,
    setEndGrainThickness,
    setKerf,
    setFlipEveryOther,
    setRotateEveryOther,
    unitSystem = 'imperial', // Default to imperial
    setUnitSystem,
  } = useBoardStore();

  const currentUnit = unitSystem === 'metric' ? 'mm' : '"';

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Board Settings</h3>
        <Button
          variant="ghost"
          size="xs"
          onClick={() => setUnitSystem?.(unitSystem === 'metric' ? 'imperial' : 'metric')}
        >
          {unitSystem === 'metric' ? 'Switch to Imperial' : 'Switch to Metric'}
        </Button>
      </div>

      <div className="space-y-1">
        <RadioGroupField
          label="Board Type"
          value={config.boardType}
          onChange={setBoardType}
          options={[
            { label: 'Edge Grain', value: 'edge' },
            { label: 'End Grain', value: 'end' },
          ]}
        />
        <NavLink to={'/info'}>
         <span className="text-sm underline">
            Learn more about types
         </span>
        </NavLink>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <NumberField
          label="Source Length"
          value={config.sourceBoardLength}
          onChange={setSourceBoardLength}
          unit={currentUnit}
          step={0.5}
          min={1}
          unitSystem={unitSystem}
        />
        <NumberField
          label="Source Thickness"
          value={config.sourceBoardThickness}
          onChange={setSourceBoardThickness}
          unit={currentUnit}
          step={0.1}
          min={0.1}
          unitSystem={unitSystem}
        />
        {config.boardType === 'end' && (
          <NumberField
            label="End-grain Thickness"
            value={config.endGrainThickness}
            onChange={setEndGrainThickness}
            unit={currentUnit}
            step={0.125}
            min={0.25}
            unitSystem={unitSystem}
          />
        )}
        <NumberField
          label="Blade Kerf"
          value={config.kerf}
          onChange={setKerf}
          unit={currentUnit}
          step={0.025}
          min={0}
          unitSystem={unitSystem}
        />
      </div>

      {config.boardType === 'end' && (
        <div className="space-y-2 pt-1">
          <CheckboxField
            label="Flip every other layer"
            checked={config.flipEveryOther}
            onChange={setFlipEveryOther}
          />
          <CheckboxField
            label="Rotate every other layer"
            checked={config.rotateEveryOther}
            onChange={setRotateEveryOther}
          />
        </div>
      )}
    </div>
  );
}

function NumberField({
  label,
  value,
  onChange,
  unit,
  step = 1,
  min = 0,
  unitSystem = 'imperial',
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  unit: string;
  step?: number;
  min?: number;
  unitSystem?: 'imperial' | 'metric';
}) {
  // Convert for display: imperial to metric (multiply by 25.4)
  const displayValue = unitSystem === 'metric' ? parseFloat((value * 25.4).toFixed(2)) : value;
  
  // Convert back from display: metric to imperial (divide by 25.4)
  const handleChange = (newDisplayValue: number) => {
    const newValue = unitSystem === 'metric' 
      ? parseFloat((newDisplayValue / 25.4).toFixed(4))
      : newDisplayValue;
    onChange(Math.max(min, newValue));
  };

  const convertedMin = unitSystem === 'metric' ? parseFloat((min * 25.4).toFixed(2)) : min;
  const convertedStep = unitSystem === 'metric' ? parseFloat((step * 25.4).toFixed(2)) : step;

  return (
    <label className="flex flex-col gap-1">
      <span className="text-[11px] font-medium text-muted-foreground">{label}</span>
      <div className="transition flex items-center rounded-lg bg-background hover:bg-zinc-100 focus:bg-background border border-zinc-300 focus:border-zinc-950">
        <input
          type="number"
          value={displayValue}
          onChange={(e) => handleChange(parseFloat(e.target.value) || convertedMin)}
          step={convertedStep}
          min={convertedMin}
          className="h-8 w-full bg-transparent px-2.5 text-sm font-medium tabular-nums text-foreground focus:outline-none"
        />
        <span className="pr-2.5 text-xs text-muted-foreground">{unit}</span>
      </div>
    </label>
  );
}

function CheckboxField({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex items-center gap-2.5 cursor-pointer group">
      <div
        className={`h-4 w-4 rounded border transition-colors flex items-center justify-center ${
          checked
            ? 'bg-foreground border-foreground'
            : 'border-muted-foreground/40 group-hover:border-muted-foreground'
        }`}
      >
        {checked && (
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
            <path
              d="M2 5L4 7L8 3"
              stroke="hsl(var(--primary-foreground))"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </div>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="sr-only" />
      <span className="text-xs text-foreground">{label}</span>
    </label>
  );
}

function RadioGroupField({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: BoardType;
  onChange: (v: BoardType) => void;
  options: { label: string; value: BoardType }[];
}) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-[11px] font-medium text-muted-foreground">{label}</span>
      <div className="flex items-center p-1 bg-black/5 rounded-xl gap-1">
        {options.map((option) => (
          <label
            key={option.value}
            className={`transition transform flex-1 h-8 px-2.5 text-sm rounded-md flex items-center justify-center cursor-pointer ${
              value === option.value
                ? 'bg-white shadow text-foreground font-medium'
                : 'bg-transparent hover:bg-white/20 active:bg-black/5 active:shadow-inner active:scale-[97%] text-black/70'
            }`}
          >
            <input
              type="radio"
              name={label}
              value={option.value}
              checked={value === option.value}
              onChange={(e) => onChange(e.target.value as BoardType)}
              className="sr-only"
            />
            {option.label}
          </label>
        ))}
      </div>
    </div>
  );
}
