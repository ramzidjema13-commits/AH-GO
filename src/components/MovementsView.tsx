import React, { useEffect, useState } from 'react';
import { STATIONS } from '../data/seedData';
import { MovementRecord, StationCode, UldCustody, UldUnit } from '../types/uld';

interface MovementsViewProps {
  units: UldUnit[];
  movements: MovementRecord[];
  preselectedUldId?: string | null;
  onRecordMovement: (movement: Omit<MovementRecord, 'id' | 'timestamp' | 'operator'>) => void;
}

export const MovementsView: React.FC<MovementsViewProps> = ({
  units,
  movements,
  preselectedUldId,
  onRecordMovement,
}) => {
  const [uldId, setUldId] = useState(preselectedUldId || (units[0]?.id ?? ''));
  const [movementType, setMovementType] = useState<'Départ' | 'Arrivée' | 'Transfert'>('Départ');
  const [flight, setFlight] = useState('AF022');
  const [dep, setDep] = useState<StationCode>('CDG');
  const [arr, setArr] = useState<StationCode>('JFK');
  const [std, setStd] = useState('14:15');
  const [sta, setSta] = useState('16:50');
  const [pos, setPos] = useState('CDG · Porte Cargo E4');
  const [custody, setCustody] = useState<UldCustody>('Compagnie');
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (preselectedUldId) {
      setUldId(preselectedUldId);
    }
  }, [preselectedUldId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const targetUnit = units.find((u) => u.id === uldId);
    if (!targetUnit) return;

    onRecordMovement({
      uldId: targetUnit.id,
      uldType: targetUnit.type,
      movementType,
      flight: flight.trim().toUpperCase() || 'AF000',
      dep,
      arr,
      std,
      sta,
      pos: pos.trim() || `${arr} · Terminal Cargo`,
      custody,
    });

    setFeedback(`Mouvement (${movementType}) enregistré pour ${targetUnit.id} sur le vol ${flight.toUpperCase()} (${dep} → ${arr}). Statistiques et position mises à jour.`);
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-col gap-gutter-xs">
        <h1 className="font-headline text-headline-lg text-light-on-surface text-balance">
          Enregistrement des mouvements ULD
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant max-w-prose text-pretty">
          Déclaration des départs, arrivées et transferts inter-escales. Chaque saisie actualise en direct la localisation, le dwell time et les flux par station.
        </p>
      </div>

      {feedback && (
        <div role="status" className="rounded-md px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-md bg-success-container text-on-success-container">
          <div className="flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-[20px]">check_circle</span>
            <span className="font-body text-body-md">{feedback}</span>
          </div>
          <button type="button" onClick={() => setFeedback(null)} className="p-gutter-xs cursor-pointer">
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        <section className="lg:col-span-5 bg-light-surface-container-lowest rounded-md p-gutter-lg border border-light-outline-variant flex flex-col gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs border-b border-light-outline-variant pb-gutter-sm">
            <h2 className="font-title text-title-lg text-light-on-surface">
              Nouveau mouvement
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Saisie rapide par numéro ULD et vol d&apos;affectation.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-on-surface-variant">Unité ULD</span>
                <select
                  value={uldId}
                  onChange={(e) => setUldId(e.target.value)}
                  className="px-gutter-md py-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-mono-sm text-light-on-surface focus:border-light-primary focus:outline-none"
                >
                  {units.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.id} ({u.type})
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-on-surface-variant">Type de flux</span>
                <select
                  value={movementType}
                  onChange={(e) => setMovementType(e.target.value as 'Départ' | 'Arrivée' | 'Transfert')}
                  className="px-gutter-md py-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface focus:border-light-primary focus:outline-none"
                >
                  <option value="Départ">Départ</option>
                  <option value="Arrivée">Arrivée</option>
                  <option value="Transfert">Transfert</option>
                </select>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-on-surface-variant">N° Vol</span>
                <input
                  type="text"
                  required
                  value={flight}
                  onChange={(e) => setFlight(e.target.value.toUpperCase())}
                  className="px-gutter-md py-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-mono-sm text-light-on-surface focus:border-light-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-on-surface-variant">Départ</span>
                <select
                  value={dep}
                  onChange={(e) => setDep(e.target.value as StationCode)}
                  className="px-gutter-md py-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-mono-sm text-light-on-surface focus:border-light-primary focus:outline-none"
                >
                  {STATIONS.map((s) => (
                    <option key={s.code} value={s.code}>
                      {s.code}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-on-surface-variant">Arrivée</span>
                <select
                  value={arr}
                  onChange={(e) => {
                    const code = e.target.value as StationCode;
                    setArr(code);
                    setPos(`${code} · Terminal Cargo`);
                  }}
                  className="px-gutter-md py-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-mono-sm text-light-on-surface focus:border-light-primary focus:outline-none"
                >
                  {STATIONS.map((s) => (
                    <option key={s.code} value={s.code}>
                      {s.code}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="grid grid-cols-2 gap-gutter-sm">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-on-surface-variant">STD (UTC)</span>
                <input
                  type="time"
                  value={std}
                  onChange={(e) => setStd(e.target.value)}
                  className="px-gutter-md py-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-mono-sm text-light-on-surface focus:border-light-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-on-surface-variant">STA (UTC)</span>
                <input
                  type="time"
                  value={sta}
                  onChange={(e) => setSta(e.target.value)}
                  className="px-gutter-md py-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-mono-sm text-light-on-surface focus:border-light-primary focus:outline-none"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-on-surface-variant">Nouvelle position</span>
                <input
                  type="text"
                  value={pos}
                  onChange={(e) => setPos(e.target.value)}
                  className="px-gutter-md py-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface focus:border-light-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-on-surface-variant">Garde</span>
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
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors font-label text-label-lg cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">flight_takeoff</span>
              <span>Valider le mouvement</span>
            </button>
          </form>
        </section>

        <section className="lg:col-span-7 bg-light-surface-container-lowest rounded-md border border-light-outline-variant overflow-hidden">
          <div className="p-gutter-md border-b border-light-outline-variant flex items-center justify-between">
            <h2 className="font-title text-title-lg text-light-on-surface">
              Historique récent des mouvements
            </h2>
            <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
              {movements.length} opérations
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                <tr>
                  <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-light-on-surface-variant">Horodatage</th>
                  <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-light-on-surface-variant">N° ULD</th>
                  <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-light-on-surface-variant">Type</th>
                  <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-light-on-surface-variant">Vol</th>
                  <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-light-on-surface-variant">Trajet</th>
                  <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-light-on-surface-variant">Position</th>
                  <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-light-on-surface-variant">Opérateur</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {movements.map((m) => (
                  <tr key={m.id} className="hover:bg-light-surface-container-low transition-colors">
                    <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-light-on-surface-variant tabular-nums whitespace-nowrap">
                      {m.timestamp}
                    </td>
                    <td className="px-gutter-md py-gutter-sm font-mono text-mono-md text-light-primary font-medium whitespace-nowrap">
                      {m.uldId}
                    </td>
                    <td className="px-gutter-md py-gutter-sm">
                      <span
                        className={`px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm whitespace-nowrap inline-block ${
                          m.movementType === 'Départ'
                            ? 'bg-light-surface-container-low text-light-primary'
                            : m.movementType === 'Arrivée'
                            ? 'bg-warning-container text-on-warning-container'
                            : 'bg-success-container text-on-success-container'
                        }`}
                      >
                        {m.movementType}
                      </span>
                    </td>
                    <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-light-on-surface">{m.flight}</td>
                    <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-light-on-surface whitespace-nowrap">
                      {m.dep} → {m.arr}
                    </td>
                    <td className="px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-surface">{m.pos}</td>
                    <td className="px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-surface-variant whitespace-nowrap">{m.operator}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};
