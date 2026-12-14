import React, { useState } from 'react';
import { STATIONS } from '../data/seedData';
import { StationCode, UldCustody, UldStatus, UldType, UldUnit } from '../types/uld';

interface AddUldModalProps {
  isOpen: boolean;
  existingIds: string[];
  onClose: () => void;
  onAddUld: (unit: UldUnit) => void;
}

const DEFAULT_TARE: Record<UldType, number> = {
  AKE: 82,
  PMC: 118,
  AKH: 76,
  RKN: 640,
  PAG: 112,
};

export const AddUldModal: React.FC<AddUldModalProps> = ({
  isOpen,
  existingIds,
  onClose,
  onAddUld,
}) => {
  const [uldId, setUldId] = useState('');
  const [type, setType] = useState<UldType>('AKE');
  const [station, setStation] = useState<StationCode>('CDG');
  const [pos, setPos] = useState('CDG · Hangar Fret 4');
  const [custody, setCustody] = useState<UldCustody>('Compagnie');
  const [status, setStatus] = useState<UldStatus>('En service');
  const [flight, setFlight] = useState('AF012');
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = uldId.trim().toUpperCase().replace(/\s+/g, '');
    if (cleaned.length < 6) {
      setError('Veuillez saisir un numéro ULD valide (ex. AKE54321AF).');
      return;
    }
    if (existingIds.includes(cleaned)) {
      setError(`L'unité ${cleaned} existe déjà dans la flotte.`);
      return;
    }

    const serialMatch = cleaned.match(/\d{4,6}/);
    const serial = serialMatch ? serialMatch[0] : cleaned.slice(3, 8);
    const ownerCode = cleaned.slice(-2).replace(/[^A-Z]/g, '') || 'AF';
    const today = new Date().toLocaleDateString('fr-FR');

    onAddUld({
      id: cleaned,
      serial,
      type,
      flight: flight.trim().toUpperCase() || 'AF000',
      dep: station,
      arr: station,
      std: '08:00',
      sta: '09:30',
      pos: pos.trim() || `${station} · Zone Cargo`,
      custody,
      dwell: 0,
      status,
      tareWeightKg: DEFAULT_TARE[type],
      ownerCode,
      lastInspection: today,
    });

    setUldId('');
    setError(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-light-on-surface/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-uld-modal-title"
    >
      <div className="w-full max-w-lg bg-light-surface-container-lowest rounded-md border border-light-outline-variant overflow-hidden">
        <div className="p-gutter-lg border-b border-light-outline-variant flex items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <h2 id="add-uld-modal-title" className="font-headline text-headline-md text-light-on-surface">
              Ajouter un ULD à la flotte
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Enregistrer une nouvelle unité de chargement et l&apos;affecter à une escale.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer la fenêtre"
            className="p-gutter-xs rounded text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-gutter-lg flex flex-col gap-gutter-md">
          {error && (
            <div className="rounded px-gutter-md py-gutter-sm bg-light-error-container text-light-on-error-container font-body text-body-sm">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                N° ULD complet *
              </span>
              <input
                type="text"
                required
                placeholder="ex. AKE54321AF"
                value={uldId}
                onChange={(e) => {
                  const val = e.target.value.toUpperCase();
                  setUldId(val);
                  setError(null);
                  const prefix = val.slice(0, 3);
                  if (['AKE', 'PMC', 'AKH', 'RKN', 'PAG'].includes(prefix)) {
                    setType(prefix as UldType);
                  }
                }}
                className="px-gutter-md py-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-mono-sm text-light-on-surface focus:border-light-primary focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Type d&apos;unité
              </span>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as UldType)}
                className="px-gutter-md py-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface focus:border-light-primary focus:outline-none"
              >
                <option value="AKE">AKE (Conteneur LD3)</option>
                <option value="PMC">PMC (Palette 96x125)</option>
                <option value="AKH">AKH (Conteneur A320)</option>
                <option value="RKN">RKN (Conteneur réfrigéré)</option>
                <option value="PAG">PAG (Palette 88x125)</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Escale d&apos;affectation
              </span>
              <select
                value={station}
                onChange={(e) => {
                  const code = e.target.value as StationCode;
                  setStation(code);
                  setPos(`${code} · Zone Cargo`);
                }}
                className="px-gutter-md py-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface focus:border-light-primary focus:outline-none"
              >
                {STATIONS.map((s) => (
                  <option key={s.code} value={s.code}>
                    {s.code} — {s.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Dernier vol associé
              </span>
              <input
                type="text"
                value={flight}
                onChange={(e) => setFlight(e.target.value.toUpperCase())}
                placeholder="ex. AF012"
                className="px-gutter-md py-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-mono-sm text-light-on-surface focus:border-light-primary focus:outline-none"
              />
            </label>
          </div>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Position exacte
            </span>
            <input
              type="text"
              value={pos}
              onChange={(e) => setPos(e.target.value)}
              placeholder="ex. CDG · Hangar Fret 4"
              className="px-gutter-md py-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface focus:border-light-primary focus:outline-none"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Garde
              </span>
              <select
                value={custody}
                onChange={(e) => setCustody(e.target.value as UldCustody)}
                className="px-gutter-md py-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface focus:border-light-primary focus:outline-none"
              >
                <option value="Compagnie">Compagnie</option>
                <option value="GHA">GHA</option>
                <option value="Autre transporteur">Autre transporteur</option>
              </select>
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Statut initial
              </span>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as UldStatus)}
                className="px-gutter-md py-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface focus:border-light-primary focus:outline-none"
              >
                <option value="En service">En service</option>
                <option value="En stock">En stock</option>
                <option value="En réparation">En réparation</option>
              </select>
            </label>
          </div>

          <div className="pt-gutter-sm flex items-center justify-end gap-gutter-sm border-t border-light-outline-variant">
            <button
              type="button"
              onClick={onClose}
              className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low font-label text-label-lg cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="px-gutter-md py-gutter-sm rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-lg cursor-pointer"
            >
              Créer l&apos;unité ULD
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
