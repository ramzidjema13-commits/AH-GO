import React, { useMemo, useState } from 'react';
import { STATIONS } from '../data/seedData';
import { AuditRecord, StationCode, UldUnit } from '../types/uld';

interface AuditViewProps {
  units: UldUnit[];
  audits: AuditRecord[];
  onAddAudit: (audit: Omit<AuditRecord, 'id' | 'timestamp'>) => void;
}

export const AuditView: React.FC<AuditViewProps> = ({
  units,
  audits,
  onAddAudit,
}) => {
  const [stationFilter, setStationFilter] = useState<string>('');
  const [resultFilter, setResultFilter] = useState<string>('');
  const [modalOpen, setModalOpen] = useState(false);

  const [uldId, setUldId] = useState(units[0]?.id ?? '');
  const [station, setStation] = useState<StationCode>('CDG');
  const [inspector, setInspector] = useState('R. Garnier');
  const [checkType, setCheckType] = useState<AuditRecord['checkType']>('Contrôle pré-vol');
  const [result, setResult] = useState<AuditRecord['result']>('Conforme');
  const [notes, setNotes] = useState('');

  const filtered = useMemo(() => {
    return audits.filter((a) => {
      if (stationFilter && a.station !== stationFilter) return false;
      if (resultFilter && a.result !== resultFilter) return false;
      return true;
    });
  }, [audits, stationFilter, resultFilter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uldId) return;
    onAddAudit({
      uldId,
      station,
      inspector: inspector.trim() || 'Superviseur CDG',
      checkType,
      result,
      notes: notes.trim() || 'Contrôle visuel et structurel effectué.',
    });
    setNotes('');
    setModalOpen(false);
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg text-light-on-surface text-balance">
            Journal d&apos;audit &amp; inspections ULD
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-prose text-pretty">
            Traçabilité des contrôles pré-vol, inspections structurelles et réceptions GHA sur l&apos;ensemble du réseau.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors font-label text-label-lg cursor-pointer whitespace-nowrap shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]">fact_check</span>
          <span>Nouvelle inspection</span>
        </button>
      </div>

      <section className="bg-light-surface-container-lowest rounded-md border border-light-outline-variant overflow-hidden">
        <div className="p-gutter-md border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <select
              value={stationFilter}
              onChange={(e) => setStationFilter(e.target.value)}
              aria-label="Filtrer par station"
              className="px-gutter-md py-gutter-xs rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface"
            >
              <option value="">Station : Toutes</option>
              {STATIONS.map((s) => (
                <option key={s.code} value={s.code}>
                  {s.code}
                </option>
              ))}
            </select>

            <select
              value={resultFilter}
              onChange={(e) => setResultFilter(e.target.value)}
              aria-label="Filtrer par résultat"
              className="px-gutter-md py-gutter-xs rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface"
            >
              <option value="">Résultat : Tous</option>
              <option value="Conforme">Conforme</option>
              <option value="Alerte mineure">Alerte mineure</option>
              <option value="Non conforme">Non conforme</option>
            </select>
          </div>

          <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
            {filtered.length} rapports d&apos;inspection
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
              <tr>
                <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-light-on-surface-variant">Réf. &amp; Date</th>
                <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-light-on-surface-variant">N° ULD</th>
                <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-light-on-surface-variant">Escale</th>
                <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-light-on-surface-variant">Type de contrôle</th>
                <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-light-on-surface-variant">Inspecteur</th>
                <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-light-on-surface-variant">Observations</th>
                <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-light-on-surface-variant">Résultat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {filtered.map((a) => (
                <tr key={a.id} className="hover:bg-light-surface-container-low transition-colors">
                  <td className="px-gutter-md py-gutter-sm">
                    <div className="flex flex-col">
                      <span className="font-mono text-mono-sm text-light-on-surface">{a.id}</span>
                      <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">{a.timestamp}</span>
                    </div>
                  </td>
                  <td className="px-gutter-md py-gutter-sm font-mono text-mono-md text-light-primary font-medium">{a.uldId}</td>
                  <td className="px-gutter-md py-gutter-sm">
                    <span className="font-mono text-mono-sm px-gutter-xs py-gutter-xs rounded bg-light-surface-container text-light-on-surface">
                      {a.station}
                    </span>
                  </td>
                  <td className="px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-surface">{a.checkType}</td>
                  <td className="px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-surface-variant whitespace-nowrap">{a.inspector}</td>
                  <td className="px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-surface max-w-md">{a.notes}</td>
                  <td className="px-gutter-md py-gutter-sm">
                    <span
                      className={`px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm whitespace-nowrap inline-block ${
                        a.result === 'Conforme'
                          ? 'bg-success-container text-on-success-container'
                          : a.result === 'Non conforme'
                          ? 'bg-light-error-container text-light-on-error-container'
                          : 'bg-warning-container text-on-warning-container'
                      }`}
                    >
                      {a.result}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-light-on-surface/40 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="audit-modal-title"
        >
          <div className="w-full max-w-lg bg-light-surface-container-lowest rounded-md border border-light-outline-variant overflow-hidden">
            <div className="p-gutter-lg border-b border-light-outline-variant flex items-center justify-between">
              <h2 id="audit-modal-title" className="font-headline text-headline-md text-light-on-surface">
                Consigner une inspection ULD
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} className="p-gutter-xs cursor-pointer">
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-gutter-lg flex flex-col gap-gutter-md">
              <div className="grid grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-light-on-surface-variant">Unité ULD</span>
                  <select
                    value={uldId}
                    onChange={(e) => setUldId(e.target.value)}
                    className="px-gutter-md py-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-mono-sm text-light-on-surface"
                  >
                    {units.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.id}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-light-on-surface-variant">Escale</span>
                  <select
                    value={station}
                    onChange={(e) => setStation(e.target.value as StationCode)}
                    className="px-gutter-md py-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-mono-sm text-light-on-surface"
                  >
                    {STATIONS.map((s) => (
                      <option key={s.code} value={s.code}>
                        {s.code}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-light-on-surface-variant">Type de contrôle</span>
                  <select
                    value={checkType}
                    onChange={(e) => setCheckType(e.target.value as AuditRecord['checkType'])}
                    className="px-gutter-md py-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface"
                  >
                    <option value="Contrôle pré-vol">Contrôle pré-vol</option>
                    <option value="Inspection structurelle">Inspection structurelle</option>
                    <option value="Réception GHA">Réception GHA</option>
                    <option value="Audit inventaire">Audit inventaire</option>
                  </select>
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-light-on-surface-variant">Résultat</span>
                  <select
                    value={result}
                    onChange={(e) => setResult(e.target.value as AuditRecord['result'])}
                    className="px-gutter-md py-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface"
                  >
                    <option value="Conforme">Conforme</option>
                    <option value="Alerte mineure">Alerte mineure</option>
                    <option value="Non conforme">Non conforme</option>
                  </select>
                </label>
              </div>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-on-surface-variant">Inspecteur</span>
                <input
                  type="text"
                  value={inspector}
                  onChange={(e) => setInspector(e.target.value)}
                  className="px-gutter-md py-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-on-surface-variant">Observations</span>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="État des panneaux, filets, sangles, verrouillage..."
                  className="px-gutter-md py-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface"
                />
              </label>

              <div className="flex justify-end gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant text-light-on-surface font-label text-label-lg cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-gutter-md py-gutter-sm rounded bg-light-primary text-light-on-primary font-label text-label-lg cursor-pointer"
                >
                  Enregistrer le rapport
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
