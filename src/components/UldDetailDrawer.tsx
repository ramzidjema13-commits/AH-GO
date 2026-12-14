import React, { useEffect, useState } from 'react';
import { UldCustody, UldStatus, UldUnit } from '../types/uld';

interface UldDetailDrawerProps {
  unit: UldUnit | null;
  onClose: () => void;
  onUpdateUnit: (updated: UldUnit) => void;
  onQuickMovement: (uldId: string) => void;
}

export const UldDetailDrawer: React.FC<UldDetailDrawerProps> = ({
  unit,
  onClose,
  onUpdateUnit,
  onQuickMovement,
}) => {
  const [status, setStatus] = useState<UldStatus>('En service');
  const [custody, setCustody] = useState<UldCustody>('Compagnie');
  const [pos, setPos] = useState('');

  useEffect(() => {
    if (unit) {
      setStatus(unit.status);
      setCustody(unit.custody);
      setPos(unit.pos);
    }
  }, [unit]);

  if (!unit) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateUnit({
      ...unit,
      status,
      custody,
      pos: pos.trim() || unit.pos,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-light-on-surface/30 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-uld-title"
    >
      <div className="w-full max-w-md bg-light-surface-container-lowest h-full border-l border-light-outline-variant flex flex-col justify-between overflow-y-auto">
        <div className="p-gutter-lg flex flex-col gap-gutter-lg">
          <div className="flex items-start justify-between gap-gutter-md border-b border-light-outline-variant pb-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Fiche unité ULD · {unit.type}
              </span>
              <h2 id="drawer-uld-title" className="font-mono text-headline-lg text-light-primary">
                {unit.id}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer la fiche ULD"
              className="p-gutter-xs rounded text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-gutter-md bg-light-surface-container-low p-gutter-md rounded-md border border-light-outline-variant">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant">Dernier vol</span>
              <span className="font-mono text-mono-md text-light-on-surface">{unit.flight}</span>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant">Trajet</span>
              <span className="font-mono text-mono-md text-light-on-surface">
                {unit.dep} → {unit.arr}
              </span>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant">STD / STA</span>
              <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                {unit.std} / {unit.sta}
              </span>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant">Dwell actuel</span>
              <span
                className={`font-mono text-mono-md tabular-nums ${
                  unit.dwell > 48 ? 'text-warning' : 'text-light-on-surface'
                }`}
              >
                {unit.dwell} h
              </span>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant">Tare</span>
              <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                {unit.tareWeightKg} kg
              </span>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant">Dernière inspection</span>
              <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                {unit.lastInspection}
              </span>
            </div>
          </div>

          <form id="uld-drawer-form" onSubmit={handleSave} className="flex flex-col gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Position actuelle
              </span>
              <input
                type="text"
                value={pos}
                onChange={(e) => setPos(e.target.value)}
                className="px-gutter-md py-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Garde / Responsabilité
              </span>
              <select
                value={custody}
                onChange={(e) => setCustody(e.target.value as UldCustody)}
                className="px-gutter-md py-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
              >
                <option value="Compagnie">Compagnie</option>
                <option value="GHA">GHA</option>
                <option value="Autre transporteur">Autre transporteur</option>
              </select>
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Statut opérationnel
              </span>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as UldStatus)}
                className="px-gutter-md py-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
              >
                <option value="En service">En service</option>
                <option value="En stock">En stock</option>
                <option value="En réparation">En réparation</option>
                <option value="Perdu">Perdu</option>
              </select>
            </label>
          </form>
        </div>

        <div className="p-gutter-lg border-t border-light-outline-variant flex flex-col gap-gutter-sm bg-light-surface-container-low">
          <button
            type="button"
            onClick={() => {
              onClose();
              onQuickMovement(unit.id);
            }}
            className="w-full inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-primary hover:bg-light-surface-container transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              flight_takeoff
            </span>
            <span className="font-label text-label-lg">Enregistrer un mouvement</span>
          </button>

          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container transition-colors font-label text-label-lg cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="submit"
              form="uld-drawer-form"
              className="flex-1 px-gutter-md py-gutter-sm rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors font-label text-label-lg cursor-pointer"
            >
              Enregistrer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
