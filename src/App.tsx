import { useEffect, useState } from 'react';
import { AddUldModal } from './components/AddUldModal';
import { AuditView } from './components/AuditView';
import { FleetView } from './components/FleetView';
import { MovementsView } from './components/MovementsView';
import { StatsAndSearchView } from './components/StatsAndSearchView';
import { TopBar } from './components/TopBar';
import { UldDetailDrawer } from './components/UldDetailDrawer';
import {
  INITIAL_AUDITS,
  INITIAL_MOVEMENTS,
  INITIAL_STATION_STATS,
  INITIAL_ULD_UNITS,
} from './data/seedData';
import {
  ActiveTab,
  AuditRecord,
  MovementRecord,
  PeriodDays,
  StationStat,
  UldUnit,
} from './types/uld';

const STORAGE_KEYS = {
  units: 'aerould_units_v1',
  stats: 'aerould_station_stats_v1',
  movements: 'aerould_movements_v1',
  audits: 'aerould_audits_v1',
};

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('stats');
  const [units, setUnits] = useState<UldUnit[]>(() =>
    loadFromStorage(STORAGE_KEYS.units, INITIAL_ULD_UNITS)
  );
  const [stationStatsByPeriod, setStationStatsByPeriod] = useState<
    Record<PeriodDays, StationStat[]>
  >(() => loadFromStorage(STORAGE_KEYS.stats, INITIAL_STATION_STATS));
  const [movements, setMovements] = useState<MovementRecord[]>(() =>
    loadFromStorage(STORAGE_KEYS.movements, INITIAL_MOVEMENTS)
  );
  const [audits, setAudits] = useState<AuditRecord[]>(() =>
    loadFromStorage(STORAGE_KEYS.audits, INITIAL_AUDITS)
  );

  const [selectedUnit, setSelectedUnit] = useState<UldUnit | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [preselectedMovementUld, setPreselectedMovementUld] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.units, JSON.stringify(units));
    } catch {
      // Ignore storage quota errors
    }
  }, [units]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.stats, JSON.stringify(stationStatsByPeriod));
    } catch {
      // Ignore storage quota errors
    }
  }, [stationStatsByPeriod]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.movements, JSON.stringify(movements));
    } catch {
      // Ignore storage quota errors
    }
  }, [movements]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.audits, JSON.stringify(audits));
    } catch {
      // Ignore storage quota errors
    }
  }, [audits]);

  const handleAddUld = (newUnit: UldUnit) => {
    setUnits((prev) => [newUnit, ...prev]);
  };

  const handleUpdateUnit = (updated: UldUnit) => {
    setUnits((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
  };

  const handleRecordMovement = (
    payload: Omit<MovementRecord, 'id' | 'timestamp' | 'operator'>
  ) => {
    const now = new Date();
    const formattedTime = `${now.toLocaleDateString('fr-FR')} ${now.toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
    })}`;
    const newMovement: MovementRecord = {
      ...payload,
      id: `MVT-${now.getFullYear()}-${String(movements.length + 843).padStart(4, '0')}`,
      timestamp: formattedTime,
      operator: 'Superviseur · CDG',
    };

    setMovements((prev) => [newMovement, ...prev]);

    setUnits((prev) =>
      prev.map((u) =>
        u.id === payload.uldId
          ? {
              ...u,
              flight: payload.flight,
              dep: payload.dep,
              arr: payload.arr,
              std: payload.std,
              sta: payload.sta,
              pos: payload.pos,
              custody: payload.custody,
              dwell: 0,
              status: u.status === 'Perdu' ? 'En service' : u.status,
            }
          : u
      )
    );

    // Reflect movement in station dispatch statistics across periods
    setStationStatsByPeriod((prev) => {
      const next = { ...prev };
      (['7', '30', '90'] as PeriodDays[]).forEach((p) => {
        next[p] = prev[p].map((row) => {
          let depDelta = 0;
          let arrDelta = 0;
          if (row.station === payload.dep && payload.movementType !== 'Arrivée') {
            depDelta = 1;
          }
          if (row.station === payload.arr && payload.movementType !== 'Départ') {
            arrDelta = 1;
          }
          if (payload.movementType === 'Départ' && row.station === payload.dep) {
            depDelta = 1;
          }
          if (payload.movementType === 'Arrivée' && row.station === payload.arr) {
            arrDelta = 1;
          }
          if (depDelta === 0 && arrDelta === 0) return row;

          const akeDelta = payload.uldType === 'AKE' || payload.uldType === 'AKH' ? 1 : 0;
          const pmcDelta = payload.uldType === 'PMC' || payload.uldType === 'RKN' ? 1 : 0;
          const pagDelta = payload.uldType === 'PAG' ? 1 : 0;

          return {
            ...row,
            dep: row.dep + depDelta,
            arr: row.arr + arrDelta,
            ake: row.ake + akeDelta,
            pmc: row.pmc + pmcDelta,
            pag: row.pag + pagDelta,
          };
        });
      });
      return next;
    });
  };

  const handleAddAudit = (payload: Omit<AuditRecord, 'id' | 'timestamp'>) => {
    const now = new Date();
    const formattedTime = `${now.toLocaleDateString('fr-FR')} ${now.toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
    })}`;
    const newAudit: AuditRecord = {
      ...payload,
      id: `AUD-${now.getFullYear()}-${String(audits.length + 319).padStart(3, '0')}`,
      timestamp: formattedTime,
    };

    setAudits((prev) => [newAudit, ...prev]);

    setUnits((prev) =>
      prev.map((u) =>
        u.id === payload.uldId
          ? {
              ...u,
              lastInspection: now.toLocaleDateString('fr-FR'),
              status: payload.result === 'Non conforme' ? 'En réparation' : u.status,
            }
          : u
      )
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface font-body antialiased">
      <TopBar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          if (tab !== 'mouvements') setPreselectedMovementUld(null);
        }}
        onOpenAddUld={() => setIsAddModalOpen(true)}
      />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-page-margin py-gutter-lg flex flex-col gap-gutter-lg">
        {activeTab === 'stats' && (
          <StatsAndSearchView
            stationStatsByPeriod={stationStatsByPeriod}
            units={units}
            onSelectUnit={(unit) => setSelectedUnit(unit)}
          />
        )}

        {activeTab === 'flotte' && (
          <FleetView
            units={units}
            onSelectUnit={(unit) => setSelectedUnit(unit)}
            onOpenAddUld={() => setIsAddModalOpen(true)}
          />
        )}

        {activeTab === 'mouvements' && (
          <MovementsView
            units={units}
            movements={movements}
            preselectedUldId={preselectedMovementUld}
            onRecordMovement={handleRecordMovement}
          />
        )}

        {activeTab === 'audit' && (
          <AuditView
            units={units}
            audits={audits}
            onAddAudit={handleAddAudit}
          />
        )}
      </main>

      <UldDetailDrawer
        unit={selectedUnit}
        onClose={() => setSelectedUnit(null)}
        onUpdateUnit={handleUpdateUnit}
        onQuickMovement={(uldId) => {
          setPreselectedMovementUld(uldId);
          setActiveTab('mouvements');
        }}
      />

      <AddUldModal
        isOpen={isAddModalOpen}
        existingIds={units.map((u) => u.id)}
        onClose={() => setIsAddModalOpen(false)}
        onAddUld={handleAddUld}
      />
    </div>
  );
}
