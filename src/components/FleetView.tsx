import React, { useMemo, useState } from 'react';
import { UldStatus, UldUnit } from '../types/uld';
import { exportToExcelAndClipboard } from '../utils/exportExcel';

interface FleetViewProps {
  units: UldUnit[];
  onSelectUnit: (unit: UldUnit) => void;
  onOpenAddUld: () => void;
}

export const FleetView: React.FC<FleetViewProps> = ({
  units,
  onSelectUnit,
  onOpenAddUld,
}) => {
  const [statusFilter, setStatusFilter] = useState<string>('Tous');
  const [query, setQuery] = useState('');
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  const counts = useMemo(() => {
    return {
      total: units.length,
      service: units.filter((u) => u.status === 'En service').length,
      stock: units.filter((u) => u.status === 'En stock').length,
      repair: units.filter((u) => u.status === 'En réparation').length,
      lost: units.filter((u) => u.status === 'Perdu').length,
    };
  }, [units]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return units.filter((u) => {
      if (statusFilter !== 'Tous' && u.status !== statusFilter) return false;
      if (q && !u.id.toLowerCase().includes(q) && !u.pos.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [units, statusFilter, query]);

  const getStatusClass = (status: UldStatus) => {
    if (status === 'En service') return 'bg-success-container text-on-success-container';
    if (status === 'Perdu') return 'bg-light-error-container text-light-on-error-container';
    return 'bg-warning-container text-on-warning-container';
  };

  const handleExportFleet = async () => {
    const headers = ['N° ULD', 'Type', 'Propriétaire', 'Tare (kg)', 'Position', 'Garde', 'Dwell (h)', 'Statut', 'Dernière inspection'];
    const rows = filtered.map((u) => [
      u.id,
      u.type,
      u.ownerCode,
      u.tareWeightKg,
      u.pos,
      u.custody,
      u.dwell,
      u.status,
      u.lastInspection,
    ]);
    await exportToExcelAndClipboard('AeroULD_Flotte_Complete', headers, rows);
    setFeedbackMsg(`Inventaire flotte (${filtered.length} ULD) exporté au format Excel (.csv).`);
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg text-light-on-surface text-balance">
            Suivi de la flotte ULD
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-prose text-pretty">
            Inventaire temps réel des conteneurs et palettes sur l&apos;ensemble des escales, disponibilité opérationnelle et suivi de garde.
          </p>
        </div>

        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={handleExportFleet}
            className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-xs rounded bg-light-surface-container-lowest text-light-primary border border-light-outline-variant hover:bg-light-surface-container-low transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              table_view
            </span>
            <span className="font-label text-label-lg">Exporter flotte (Excel)</span>
          </button>
        </div>
      </div>

      {feedbackMsg && (
        <div role="status" className="rounded-md px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-md bg-success-container text-on-success-container">
          <div className="flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-[20px]">check_circle</span>
            <span className="font-body text-body-md">{feedbackMsg}</span>
          </div>
          <button type="button" onClick={() => setFeedbackMsg(null)} className="p-gutter-xs cursor-pointer">
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>
      )}

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
        <div className="bg-light-surface-container-lowest rounded-md p-gutter-md border border-light-outline-variant flex items-center justify-between">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-on-surface-variant">Parc total suivi</span>
            <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">{counts.total}</span>
          </div>
          <span className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-light-surface-container-low text-light-primary">
            <span className="material-symbols-outlined text-[22px]">inventory_2</span>
          </span>
        </div>

        <div className="bg-light-surface-container-lowest rounded-md p-gutter-md border border-light-outline-variant flex items-center justify-between">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-on-surface-variant">En service actif</span>
            <span className="font-headline text-headline-lg text-success tabular-nums">{counts.service}</span>
          </div>
          <span className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-success-container text-on-success-container">
            <span className="material-symbols-outlined text-[22px]">check_circle</span>
          </span>
        </div>

        <div className="bg-light-surface-container-lowest rounded-md p-gutter-md border border-light-outline-variant flex items-center justify-between">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-on-surface-variant">Stock &amp; Atelier</span>
            <span className="font-headline text-headline-lg text-warning tabular-nums">{counts.stock + counts.repair}</span>
          </div>
          <span className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-warning-container text-on-warning-container">
            <span className="material-symbols-outlined text-[22px]">build</span>
          </span>
        </div>

        <div className="bg-light-surface-container-lowest rounded-md p-gutter-md border border-light-outline-variant flex items-center justify-between">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-on-surface-variant">Unités égarées</span>
            <span className="font-headline text-headline-lg text-light-error tabular-nums">{counts.lost}</span>
          </div>
          <span className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-light-error-container text-light-on-error-container">
            <span className="material-symbols-outlined text-[22px]">warning</span>
          </span>
        </div>
      </section>

      <section className="bg-light-surface-container-lowest rounded-md border border-light-outline-variant overflow-hidden">
        <div className="p-gutter-md border-b border-light-outline-variant flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
          <div className="flex flex-wrap items-center gap-gutter-xs">
            {['Tous', 'En service', 'En stock', 'En réparation', 'Perdu'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-gutter-md py-gutter-xs rounded font-label text-label-sm transition-colors cursor-pointer ${
                  statusFilter === st
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-low text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-gutter-sm">
            <label className="relative flex items-center">
              <span className="material-symbols-outlined text-[18px] text-light-on-surface-variant absolute left-3 pointer-events-none">
                search
              </span>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filtrer par N° ULD ou zone..."
                className="pl-10 pr-gutter-md py-gutter-xs rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-mono-sm text-light-on-surface focus:border-light-primary focus:outline-none"
              />
            </label>
            <button
              type="button"
              onClick={onOpenAddUld}
              className="px-gutter-md py-gutter-xs rounded bg-light-surface-container-low text-light-primary border border-light-outline-variant hover:bg-light-surface-container font-label text-label-sm cursor-pointer whitespace-nowrap"
            >
              + Nouveau
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
              <tr>
                <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-light-on-surface-variant">N° ULD</th>
                <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-light-on-surface-variant">Type</th>
                <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-light-on-surface-variant">Tare</th>
                <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-light-on-surface-variant">Position actuelle</th>
                <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-light-on-surface-variant">Garde</th>
                <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-light-on-surface-variant">Dwell</th>
                <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-light-on-surface-variant">Dernière insp.</th>
                <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-light-on-surface-variant">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {filtered.map((u) => (
                <tr
                  key={u.id}
                  onClick={() => onSelectUnit(u)}
                  className="hover:bg-light-surface-container-low transition-colors cursor-pointer"
                >
                  <td className="px-gutter-md py-gutter-sm font-mono text-mono-md text-light-primary font-medium">{u.id}</td>
                  <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-light-on-surface">{u.type}</td>
                  <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-light-on-surface-variant tabular-nums">{u.tareWeightKg} kg</td>
                  <td className="px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-surface">{u.pos}</td>
                  <td className="px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-surface">{u.custody}</td>
                  <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm tabular-nums text-light-on-surface">{u.dwell} h</td>
                  <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm tabular-nums text-light-on-surface-variant">{u.lastInspection}</td>
                  <td className="px-gutter-md py-gutter-sm">
                    <span className={`px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm whitespace-nowrap inline-block ${getStatusClass(u.status)}`}>
                      {u.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
