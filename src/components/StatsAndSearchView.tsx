import React, { useMemo, useState } from 'react';
import { PeriodDays, StationCode, StationStat, UldStatus, UldType, UldUnit } from '../types/uld';
import { exportToExcelAndClipboard } from '../utils/exportExcel';

interface StatsAndSearchViewProps {
  stationStatsByPeriod: Record<PeriodDays, StationStat[]>;
  units: UldUnit[];
  onSelectUnit: (unit: UldUnit) => void;
}

export const StatsAndSearchView: React.FC<StatsAndSearchViewProps> = ({
  stationStatsByPeriod,
  units,
  onSelectUnit,
}) => {
  const [period, setPeriod] = useState<PeriodDays>('30');
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  // Search & filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [depStation, setDepStation] = useState<string>('');
  const [arrStation, setArrStation] = useState<string>('');
  const [typeFilter, setTypeFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [selectedStationFilter, setSelectedStationFilter] = useState<StationCode | null>(null);

  const rows = stationStatsByPeriod[period];

  const kpis = useMemo(() => {
    const totalDep = rows.reduce((s, r) => s + r.dep, 0);
    const totalArr = rows.reduce((s, r) => s + r.arr, 0);
    const avgDwell = Math.round(rows.reduce((s, r) => s + r.dwell, 0) / rows.length);
    const imbalancedStations = rows.filter((r) => r.arr - r.dep >= 5);
    const maxVal = Math.max(...rows.map((r) => Math.max(r.dep, r.arr)), 1);

    const sumAke = rows.reduce((s, r) => s + r.ake, 0);
    const sumPmc = rows.reduce((s, r) => s + r.pmc, 0);
    const sumPag = rows.reduce((s, r) => s + r.pag, 0);
    const totalTypes = Math.max(sumAke + sumPmc + sumPag, 1);
    const pctAke = Math.round((sumAke / totalTypes) * 100);
    const pctPmc = Math.round((sumPmc / totalTypes) * 100);
    const pctPag = Math.max(0, 100 - pctAke - pctPmc);

    return {
      totalDep,
      totalArr,
      totalFlux: totalDep + totalArr,
      avgDwell,
      imbalancedCount: imbalancedStations.length,
      imbalancedList: imbalancedStations.map((s) => s.station).join(', '),
      maxVal,
      pctAke,
      pctPmc,
      pctPag,
    };
  }, [rows]);

  const filteredUnits = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return units.filter((u) => {
      if (
        q &&
        !u.id.toLowerCase().includes(q) &&
        !u.serial.toLowerCase().includes(q) &&
        !u.flight.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (depStation && u.dep !== depStation) return false;
      if (arrStation && u.arr !== arrStation) return false;
      if (typeFilter && u.type !== typeFilter) return false;
      if (statusFilter && u.status !== statusFilter) return false;
      if (selectedStationFilter && u.dep !== selectedStationFilter && u.arr !== selectedStationFilter) {
        return false;
      }
      return true;
    });
  }, [units, searchQuery, depStation, arrStation, typeFilter, statusFilter, selectedStationFilter]);

  const hasActiveFilters = Boolean(
    searchQuery || depStation || arrStation || typeFilter || statusFilter || selectedStationFilter
  );

  const resetFilters = () => {
    setSearchQuery('');
    setDepStation('');
    setArrStation('');
    setTypeFilter('');
    setStatusFilter('');
    setSelectedStationFilter(null);
  };

  const handleExportStationStats = async () => {
    const headers = ['Station', 'Départs', 'Arrivées', 'Solde', 'Dwell (h)', 'AKE', 'PMC', 'PAG', 'Équilibre'];
    const dataRows = rows.map((r) => {
      const net = r.arr - r.dep;
      return [
        r.station,
        r.dep,
        r.arr,
        net > 0 ? `+${net}` : net,
        r.dwell,
        r.ake,
        r.pmc,
        r.pag,
        net >= 5 ? 'Déséquilibre' : 'Équilibré',
      ];
    });
    const { copied } = await exportToExcelAndClipboard(`AeroULD_Stats_Stations_${period}j`, headers, dataRows);
    setFeedbackMsg(
      copied
        ? `Feuille "Stats par station" (${period} j) téléchargée (.csv Excel) et copiée dans le presse-papiers.`
        : `Feuille "Stats par station" (${period} j) exportée au format Excel (.csv).`
    );
  };

  const handleExportSearchResults = async () => {
    const headers = [
      'N° ULD',
      'Série',
      'Type',
      'Dernier vol',
      'Départ',
      'Arrivée',
      'STD / STA',
      'Position actuelle',
      'Garde',
      'Dwell (h)',
      'Statut',
    ];
    const dataRows = filteredUnits.map((u) => [
      u.id,
      u.serial,
      u.type,
      u.flight,
      u.dep,
      u.arr,
      `${u.std} / ${u.sta}`,
      u.pos,
      u.custody,
      u.dwell,
      u.status,
    ]);
    const { copied } = await exportToExcelAndClipboard('AeroULD_Recherche_ULD', headers, dataRows);
    setFeedbackMsg(
      copied
        ? `Résultats de recherche ULD (${filteredUnits.length} unités) téléchargés (.csv Excel) et copiés dans le presse-papiers.`
        : `Résultats de recherche ULD (${filteredUnits.length} unités) exportés au format Excel (.csv).`
    );
  };

  const getStatusClass = (status: UldStatus) => {
    if (status === 'En service') return 'bg-success-container text-on-success-container';
    if (status === 'Perdu') return 'bg-light-error-container text-light-on-error-container';
    return 'bg-warning-container text-on-warning-container';
  };

  const toggleStationFilter = (station: StationCode) => {
    setSelectedStationFilter((prev) => (prev === station ? null : station));
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg text-light-on-surface text-balance">
            Statistiques du dispatch &amp; recherche ULD
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-prose text-pretty">
            Analyse des flux entrants et sortants par escale, détection des déséquilibres et recherche multicritère par numéro ULD ou trajet.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm">
          <select
            id="periodSelect"
            aria-label="Période d'analyse"
            value={period}
            onChange={(e) => setPeriod(e.target.value as PeriodDays)}
            className="px-gutter-md py-gutter-xs rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm text-light-on-surface cursor-pointer focus:border-light-primary focus:outline-none"
          >
            <option value="7">7 derniers jours</option>
            <option value="30">30 derniers jours</option>
            <option value="90">90 derniers jours</option>
          </select>

          <button
            id="exportStatsBtn"
            type="button"
            onClick={handleExportStationStats}
            className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-xs rounded bg-light-surface-container-lowest text-light-primary border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-100 ease-out whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              table_view
            </span>
            <span className="font-label text-label-lg">Stats par station (Excel)</span>
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedbackMsg && (
        <div
          role="status"
          className="rounded-md px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-md bg-success-container text-on-success-container"
        >
          <div className="flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              check_circle
            </span>
            <span className="font-body text-body-md">{feedbackMsg}</span>
          </div>
          <button
            type="button"
            aria-label="Fermer la notification"
            onClick={() => setFeedbackMsg(null)}
            className="p-gutter-xs rounded hover:opacity-80 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>
      )}

      {/* KPI Strip */}
      <section aria-label="Indicateurs de dispatch" className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md items-stretch">
        <div className="h-full bg-light-surface-container-lowest rounded-md p-gutter-md border border-light-outline-variant flex items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Flux ULD traités (période)
            </span>
            <div className="flex items-center gap-gutter-sm flex-wrap">
              <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
                {kpis.totalFlux}
              </span>
              <span className="font-body text-body-sm text-success tabular-nums">
                {kpis.totalDep} départs · {kpis.totalArr} arrivées
              </span>
            </div>
          </div>
          <span className="inline-flex items-center justify-center w-11 h-11 rounded-md bg-light-surface-container-low text-light-primary shrink-0">
            <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
              sync_alt
            </span>
          </span>
        </div>

        <div className="h-full bg-light-surface-container-lowest rounded-md p-gutter-md border border-light-outline-variant flex items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Dwell time moyen réseau
            </span>
            <div className="flex items-center gap-gutter-sm flex-wrap">
              <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
                {kpis.avgDwell} h
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant">
                Seuil alerte : 48 h
              </span>
            </div>
          </div>
          <span className="inline-flex items-center justify-center w-11 h-11 rounded-md bg-light-surface-container-low text-light-primary shrink-0">
            <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
              schedule
            </span>
          </span>
        </div>

        <div className="h-full bg-light-surface-container-lowest rounded-md p-gutter-md border border-light-outline-variant flex items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Stations en déséquilibre
            </span>
            <div className="flex items-center gap-gutter-sm flex-wrap">
              <span className="font-headline text-headline-lg text-warning tabular-nums">
                {kpis.imbalancedCount}
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant">
                {kpis.imbalancedCount > 0
                  ? `Excédent d'arrivées (${kpis.imbalancedList})`
                  : 'Réseau équilibré'}
              </span>
            </div>
          </div>
          <span className="inline-flex items-center justify-center w-11 h-11 rounded-md bg-warning-container text-on-warning-container shrink-0">
            <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
              balance
            </span>
          </span>
        </div>
      </section>

      {/* Section 1: Dispatch Stats Charts & Station Table */}
      <section aria-label="Statistiques du dispatch par station" className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
        {/* Histogram: Departures vs Arrivals */}
        <div className="lg:col-span-5 bg-light-surface-container-lowest rounded-md p-gutter-lg border border-light-outline-variant flex flex-col justify-between gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-sm">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-title text-title-lg text-light-on-surface">
                Flux entrants / sortants par station
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Comparatif des départs et arrivées sur la période.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-gutter-md">
            {rows.map((r) => {
              const depW = Math.round((r.dep / kpis.maxVal) * 100);
              const arrW = Math.round((r.arr / kpis.maxVal) * 100);
              const isSelected = selectedStationFilter === r.station;
              return (
                <button
                  key={r.station}
                  type="button"
                  onClick={() => toggleStationFilter(r.station)}
                  title={`Filtrer la recherche sur l'escale ${r.station}`}
                  className={`w-full text-left flex flex-col gap-gutter-xs rounded p-1.5 -m-1.5 transition-colors cursor-pointer ${
                    isSelected ? 'bg-light-surface-container-low ring-1 ring-light-primary' : 'hover:bg-light-surface-container-low/60'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-mono-sm text-light-on-surface font-medium">
                      {r.station}
                    </span>
                    <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                      {r.dep} dép. / {r.arr} arr.
                    </span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <div className="h-2 rounded-full bg-light-surface-container-low overflow-hidden">
                      <div
                        className="h-2 rounded-full bg-light-primary transition-all duration-300"
                        style={{ width: `${depW}%` }}
                      />
                    </div>
                    <div className="h-2 rounded-full bg-light-surface-container-low overflow-hidden">
                      <div
                        className="h-2 rounded-full bg-light-secondary-container transition-all duration-300"
                        style={{ width: `${arrW}%` }}
                      />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="pt-gutter-sm border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-md">
            <div className="flex items-center gap-gutter-md">
              <span className="inline-flex items-center gap-gutter-xs">
                <span className="w-3 h-3 rounded-sm bg-light-primary inline-block" />
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Départs
                </span>
              </span>
              <span className="inline-flex items-center gap-gutter-xs">
                <span className="w-3 h-3 rounded-sm bg-light-secondary-container inline-block" />
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Arrivées
                </span>
              </span>
            </div>
            <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
              AKE {kpis.pctAke} % · PMC {kpis.pctPmc} % · PAG {kpis.pctPag} %
            </span>
          </div>
        </div>

        {/* Station Breakdown Table */}
        <div className="lg:col-span-7 bg-light-surface-container-lowest rounded-md border border-light-outline-variant overflow-hidden flex flex-col">
          <div className="p-gutter-md border-b border-light-outline-variant flex items-center justify-between gap-gutter-sm">
            <h2 className="font-title text-title-lg text-light-on-surface">
              Détail par station
            </h2>
            <div className="flex items-center gap-gutter-sm">
              {selectedStationFilter && (
                <button
                  type="button"
                  onClick={() => setSelectedStationFilter(null)}
                  className="font-label text-label-sm text-light-primary hover:underline cursor-pointer"
                >
                  Filtre : {selectedStationFilter} ×
                </button>
              )}
              <span className="font-label text-label-sm text-light-on-surface-variant">
                {rows.length} escales actives
              </span>
            </div>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                <tr>
                  <th scope="col" className="px-gutter-sm py-gutter-sm text-light-on-surface-variant">
                    <span className="font-label text-label-sm">Station</span>
                  </th>
                  <th scope="col" className="px-gutter-sm py-gutter-sm text-light-on-surface-variant">
                    <span className="font-label text-label-sm">Départs</span>
                  </th>
                  <th scope="col" className="px-gutter-sm py-gutter-sm text-light-on-surface-variant">
                    <span className="font-label text-label-sm">Arrivées</span>
                  </th>
                  <th scope="col" className="px-gutter-sm py-gutter-sm text-light-on-surface-variant">
                    <span className="font-label text-label-sm">Solde</span>
                  </th>
                  <th scope="col" className="px-gutter-sm py-gutter-sm text-light-on-surface-variant">
                    <span className="font-label text-label-sm">Dwell</span>
                  </th>
                  <th scope="col" className="px-gutter-sm py-gutter-sm text-light-on-surface-variant">
                    <span className="font-label text-label-sm">AKE</span>
                  </th>
                  <th scope="col" className="px-gutter-sm py-gutter-sm text-light-on-surface-variant">
                    <span className="font-label text-label-sm">PMC</span>
                  </th>
                  <th scope="col" className="px-gutter-sm py-gutter-sm text-light-on-surface-variant">
                    <span className="font-label text-label-sm">PAG</span>
                  </th>
                  <th scope="col" className="px-gutter-sm py-gutter-sm text-light-on-surface-variant">
                    <span className="font-label text-label-sm">Équilibre</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {rows.map((r) => {
                  const net = r.arr - r.dep;
                  const isImbalanced = net >= 5;
                  const dwellAlert = r.dwell > 48;
                  const isSelected = selectedStationFilter === r.station;
                  return (
                    <tr
                      key={r.station}
                      onClick={() => toggleStationFilter(r.station)}
                      className={`transition-colors duration-100 ease-out cursor-pointer ${
                        isSelected
                          ? 'bg-light-surface-container-low'
                          : 'hover:bg-light-surface-container-low'
                      }`}
                    >
                      <td className="px-gutter-sm py-gutter-sm">
                        <span className="font-mono text-mono-sm px-gutter-xs py-gutter-xs rounded bg-light-surface-container text-light-on-surface">
                          {r.station}
                        </span>
                      </td>
                      <td className="px-gutter-sm py-gutter-sm">
                        <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                          {r.dep}
                        </span>
                      </td>
                      <td className="px-gutter-sm py-gutter-sm">
                        <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                          {r.arr}
                        </span>
                      </td>
                      <td className="px-gutter-sm py-gutter-sm">
                        <span
                          className={`font-mono text-mono-sm tabular-nums ${
                            net > 0 ? 'text-warning' : 'text-success'
                          }`}
                        >
                          {net > 0 ? `+${net}` : net}
                        </span>
                      </td>
                      <td className="px-gutter-sm py-gutter-sm">
                        <span
                          className={`font-mono text-mono-sm tabular-nums ${
                            dwellAlert ? 'text-warning' : 'text-light-on-surface'
                          }`}
                        >
                          {r.dwell} h
                        </span>
                      </td>
                      <td className="px-gutter-sm py-gutter-sm">
                        <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                          {r.ake}
                        </span>
                      </td>
                      <td className="px-gutter-sm py-gutter-sm">
                        <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                          {r.pmc}
                        </span>
                      </td>
                      <td className="px-gutter-sm py-gutter-sm">
                        <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                          {r.pag}
                        </span>
                      </td>
                      <td className="px-gutter-sm py-gutter-sm">
                        <span
                          className={`px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm whitespace-nowrap inline-block ${
                            isImbalanced
                              ? 'bg-warning-container text-on-warning-container'
                              : 'bg-success-container text-on-success-container'
                          }`}
                        >
                          {isImbalanced ? 'Déséquilibre' : 'Équilibré'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Section 2: Multi-Criteria Search by ULD Number & Station */}
      <section
        aria-label="Recherche par numéro d'ULD et par station"
        className="bg-light-surface-container-lowest rounded-md border border-light-outline-variant overflow-hidden flex flex-col"
      >
        <div className="p-gutter-md border-b border-light-outline-variant flex flex-col gap-gutter-md">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-title text-title-lg text-light-on-surface">
                Recherche par numéro d&apos;ULD et par station
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Recherche exacte ou partielle (ex. « AKE »), filtrée par escale de départ, escale d&apos;arrivée, type et statut.
              </p>
            </div>

            <div className="flex items-center gap-gutter-sm">
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-xs rounded text-light-on-surface-variant hover:bg-light-surface-container-low transition-colors duration-100 ease-out whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span className="font-label text-label-sm">Réinitialiser</span>
                </button>
              )}

              <button
                id="exportSearchBtn"
                type="button"
                onClick={handleExportSearchResults}
                className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-xs rounded bg-light-surface-container-low text-light-primary border border-light-outline-variant hover:bg-light-surface-container transition-colors duration-100 ease-out whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  table_view
                </span>
                <span className="font-label text-label-lg">Exporter le résultat (Excel)</span>
              </button>
            </div>
          </div>

          {/* Search Filter Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-gutter-sm items-center">
            <label className="relative flex items-center lg:col-span-2">
              <span
                className="material-symbols-outlined text-[18px] text-light-on-surface-variant absolute left-3 pointer-events-none"
                aria-hidden="true"
              >
                search
              </span>
              <input
                id="searchUldInput"
                list="uldAutocomplete"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="N° ULD partiel ou exact (ex. AKE, 12345)..."
                aria-label="Rechercher par numéro d'ULD"
                className="w-full pl-10 pr-gutter-md py-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-mono-sm text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
              />
              <datalist id="uldAutocomplete">
                {units.map((u) => (
                  <option key={u.id} value={u.id} />
                ))}
              </datalist>
            </label>

            <select
              id="searchDepStation"
              aria-label="Station de départ"
              value={depStation}
              onChange={(e) => setDepStation(e.target.value)}
              className="px-gutter-md py-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface cursor-pointer focus:border-light-primary focus:outline-none"
            >
              <option value="">Départ : Toutes</option>
              <option value="CDG">Départ : CDG</option>
              <option value="JFK">Départ : JFK</option>
              <option value="ORY">Départ : ORY</option>
              <option value="DXB">Départ : DXB</option>
              <option value="FRA">Départ : FRA</option>
              <option value="LYS">Départ : LYS</option>
            </select>

            <select
              id="searchArrStation"
              aria-label="Station d'arrivée"
              value={arrStation}
              onChange={(e) => setArrStation(e.target.value)}
              className="px-gutter-md py-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface cursor-pointer focus:border-light-primary focus:outline-none"
            >
              <option value="">Arrivée : Toutes</option>
              <option value="CDG">Arrivée : CDG</option>
              <option value="JFK">Arrivée : JFK</option>
              <option value="ORY">Arrivée : ORY</option>
              <option value="DXB">Arrivée : DXB</option>
              <option value="LYS">Arrivée : LYS</option>
              <option value="FRA">Arrivée : FRA</option>
            </select>

            <select
              id="searchType"
              aria-label="Type d'ULD"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as UldType | '')}
              className="px-gutter-md py-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface cursor-pointer focus:border-light-primary focus:outline-none"
            >
              <option value="">Type : Tous</option>
              <option value="AKE">AKE (LD3)</option>
              <option value="PMC">PMC</option>
              <option value="AKH">AKH</option>
              <option value="RKN">RKN</option>
              <option value="PAG">PAG</option>
            </select>

            <select
              id="searchStatus"
              aria-label="Statut"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-gutter-md py-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface cursor-pointer focus:border-light-primary focus:outline-none"
            >
              <option value="">Statut : Tous</option>
              <option value="En service">En service</option>
              <option value="En réparation">En réparation</option>
              <option value="En stock">En stock</option>
              <option value="Perdu">Perdu</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
              <tr>
                <th scope="col" className="px-gutter-md py-gutter-sm text-light-on-surface-variant">
                  <span className="font-label text-label-sm">N° ULD &amp; Série</span>
                </th>
                <th scope="col" className="px-gutter-md py-gutter-sm text-light-on-surface-variant">
                  <span className="font-label text-label-sm">Dernier vol</span>
                </th>
                <th scope="col" className="px-gutter-md py-gutter-sm text-light-on-surface-variant">
                  <span className="font-label text-label-sm">Trajet (Dép. → Arr.)</span>
                </th>
                <th scope="col" className="px-gutter-md py-gutter-sm text-light-on-surface-variant">
                  <span className="font-label text-label-sm">STD / STA</span>
                </th>
                <th scope="col" className="px-gutter-md py-gutter-sm text-light-on-surface-variant">
                  <span className="font-label text-label-sm">Position actuelle</span>
                </th>
                <th scope="col" className="px-gutter-md py-gutter-sm text-light-on-surface-variant">
                  <span className="font-label text-label-sm">Garde</span>
                </th>
                <th scope="col" className="px-gutter-md py-gutter-sm text-light-on-surface-variant">
                  <span className="font-label text-label-sm">Dwell</span>
                </th>
                <th scope="col" className="px-gutter-md py-gutter-sm text-light-on-surface-variant">
                  <span className="font-label text-label-sm">Statut</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {filteredUnits.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-gutter-md py-gutter-xl text-center">
                    <div className="flex flex-col items-center gap-gutter-sm">
                      <span className="material-symbols-outlined text-[32px] text-light-on-surface-variant">
                        inventory_2
                      </span>
                      <p className="font-body text-body-md text-light-on-surface">
                        Aucun ULD ne correspond aux critères sélectionnés.
                      </p>
                      <button
                        type="button"
                        onClick={resetFilters}
                        className="px-gutter-md py-gutter-xs rounded bg-light-surface-container-low text-light-primary font-label text-label-sm hover:bg-light-surface-container cursor-pointer"
                      >
                        Effacer les filtres
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredUnits.map((u) => (
                  <tr
                    key={u.id}
                    onClick={() => onSelectUnit(u)}
                    className="hover:bg-light-surface-container-low transition-colors duration-100 ease-out cursor-pointer"
                  >
                    <td className="px-gutter-md py-gutter-sm">
                      <div className="flex items-center gap-gutter-xs">
                        <span className="font-mono text-mono-md text-light-primary font-medium">
                          {u.id}
                        </span>
                        <span className="font-mono text-mono-sm text-light-on-surface-variant">
                          · {u.serial}
                        </span>
                      </div>
                    </td>
                    <td className="px-gutter-md py-gutter-sm">
                      <span className="font-mono text-mono-sm text-light-on-surface">
                        {u.flight}
                      </span>
                    </td>
                    <td className="px-gutter-md py-gutter-sm">
                      <span className="font-mono text-mono-sm text-light-on-surface whitespace-nowrap">
                        {u.dep} → {u.arr}
                      </span>
                    </td>
                    <td className="px-gutter-md py-gutter-sm">
                      <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums whitespace-nowrap">
                        {u.std} / {u.sta}
                      </span>
                    </td>
                    <td className="px-gutter-md py-gutter-sm">
                      <span className="font-body text-body-sm text-light-on-surface">
                        {u.pos}
                      </span>
                    </td>
                    <td className="px-gutter-md py-gutter-sm">
                      <span className="font-body text-body-sm text-light-on-surface">
                        {u.custody}
                      </span>
                    </td>
                    <td className="px-gutter-md py-gutter-sm">
                      <span
                        className={`font-mono text-mono-sm tabular-nums whitespace-nowrap ${
                          u.dwell > 48 ? 'text-warning' : 'text-light-on-surface'
                        }`}
                      >
                        {u.dwell} h
                      </span>
                    </td>
                    <td className="px-gutter-md py-gutter-sm">
                      <span
                        className={`px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm whitespace-nowrap inline-block ${getStatusClass(
                          u.status
                        )}`}
                      >
                        {u.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
