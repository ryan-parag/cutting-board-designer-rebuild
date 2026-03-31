import { useBoardStore } from '@/store/useBoardStore';
import { DEFAULT_SPECIES, getSpecieById, getSpecieColor } from '@/data/species';
import { Reorder, useDragControls } from 'framer-motion';
import { GripVertical, Plus, Trash2, X } from 'lucide-react';
import type { Strip } from '@/types/board';
import { Button } from './ui/button';

export function StripController() {
  const { config, reorderStrips, addStrip, removeStrip, updateStrip, selectedStripId, selectStrip, unitSystem } = useBoardStore();
  const { strips } = config;
  const clearAllStrips = useBoardStore((s) => s.clearAllStrips);

  return (
    <div className="space-y-1 h-auto md:h-full overflow-hidden flex flex-col">
      <header className="px-6 py-5 border-b border-border flex items-center justify-between">
        <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Strips ({strips.length})</h3>
        <Button
          onClick={() => addStrip('maple')}
          size={'sm'}
          variant="outline"
        >
          <Plus size={12} />
          Add
        </Button>
      </header>
      <div className="md:flex-1 h-auto md:h-full overflow-y-auto px-4 py-4 mb-12 space-y-4">
        {strips.length === 0 && (
          <p className="text-xs text-muted-foreground py-4 text-center">No strips yet. Add one to start.</p>
        )}

        <Reorder.Group
          axis="y"
          values={strips}
          onReorder={reorderStrips}
          className="space-y-1 h-auto md:h-full"
        >
          {strips.map((strip) => (
            <StripItem
              key={strip.id}
              strip={strip}
              isSelected={strip.id === selectedStripId}
              onSelect={() => selectStrip(strip.id === selectedStripId ? null : strip.id)}
              onRemove={() => removeStrip(strip.id)}
              onUpdate={(updates) => updateStrip(strip.id, updates)}
              unitSystem={unitSystem}
            />
          ))}
        </Reorder.Group>
        <div className="h-4"/>
      </div>
      <footer className="px-6 py-5 border-t border-border">
        <Button
          onClick={clearAllStrips}
          variant='outline'
          size={'xs'}
        >
          <Trash2 size={12} />
          Clear all strips
        </Button>
      </footer>
    </div>
  );
}

function StripItem({
  strip,
  isSelected,
  onSelect,
  onRemove,
  onUpdate,
  unitSystem = 'imperial',
}: {
  strip: Strip;
  isSelected: boolean;
  onSelect: () => void;
  onRemove: () => void;
  onUpdate: (updates: Partial<Omit<Strip, 'id'>>) => void;
  unitSystem?: 'imperial' | 'metric';
}) {
  const controls = useDragControls();
  const specie = getSpecieById(strip.specieId);
  
  // Convert for display: imperial to metric (multiply by 25.4)
  const displayWidth = unitSystem === 'metric' ? parseFloat((strip.width * 25.4).toFixed(2)) : strip.width;
  const unitLabel = unitSystem === 'metric' ? 'mm' : '"';
  
  // Convert back from display: metric to imperial (divide by 25.4)
  const handleWidthChange = (newDisplayValue: number) => {
    const newValue = unitSystem === 'metric' 
      ? parseFloat((newDisplayValue / 25.4).toFixed(4))
      : newDisplayValue;
    onUpdate({ width: Math.max(0.125, newValue) });
  };
  
  const convertedStep = unitSystem === 'metric' ? parseFloat((0.125 * 25.4).toFixed(2)) : 0.125;
  const convertedMin = unitSystem === 'metric' ? parseFloat((0.125 * 25.4).toFixed(2)) : 0.125;

  return (
    <Reorder.Item
      value={strip}
      dragListener={false}
      dragControls={controls}
      className={`group flex items-center gap-2 rounded-xl border px-2 py-1 transition-all ${
        isSelected
          ? 'border-accent bg-accent/5 shadow-sm'
          : 'border-transparent bg-secondary/50 hover:bg-secondary'
      }`}
      layout
      transition={{ type: 'spring', stiffness: 500, damping: 35 }}
    >
      {/* Drag handle */}
      <button
        onPointerDown={(e) => controls.start(e)}
        className="cursor-grab touch-none text-muted-foreground hover:text-foreground active:cursor-grabbing opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <GripVertical size={14} />
      </button>

      {/* Color swatch */}
      <button
        onClick={onSelect}
        className="h-6 w-6 shrink-0 rounded-md border border-foreground/10 transition-transform hover:scale-110"
        style={{ backgroundColor: getSpecieColor(strip.specieId) }}
        title={specie?.name}
      />

      {/* Species select */}
      <select
        value={strip.specieId}
        onChange={(e) => onUpdate({ specieId: e.target.value })}
        className="h-7 flex-1 min-w-0 truncate rounded-sm border-none bg-transparent group-hover:bg-black/5 px-1 text-xs font-medium text-foreground focus:outline-none focus:ring-1 focus:ring-ring pr-2"
      >
        {DEFAULT_SPECIES.map((s) => (
          <option key={s.id} value={s.id}>{s.name}</option>
        ))}
      </select>

      {/* Width input */}
      <div className="flex items-center gap-1">
        <input
          type="number"
          value={displayWidth}
          onChange={(e) => handleWidthChange(parseFloat(e.target.value) || convertedMin)}
          step={convertedStep}
          min={convertedMin}
          className="h-7 w-14 rounded-sm border-none bg-transparent group-hover:bg-black/5 px-2 text-right text-xs font-medium tabular-nums text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
        />
        <span className="text-[10px] text-muted-foreground">{unitLabel}</span>
      </div>

      {/* Remove */}
      <button
        onClick={onRemove}
        className="ml-auto text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 hover:text-destructive"
      >
        <X size={14} />
      </button>
    </Reorder.Item>
  );
}
