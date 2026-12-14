export type UldType = 'AKE' | 'PMC' | 'AKH' | 'RKN' | 'PAG';

export type UldStatus = 'En service' | 'En réparation' | 'En stock' | 'Perdu';

export type UldCustody = 'Compagnie' | 'GHA' | 'Autre transporteur';

export type StationCode = 'CDG' | 'JFK' | 'ORY' | 'DXB' | 'LYS' | 'FRA';

export type PeriodDays = '7' | '30' | '90';

export type ActiveTab = 'flotte' | 'mouvements' | 'stats' | 'audit';

export interface StationStat {
  station: StationCode;
  dep: number;
  arr: number;
  dwell: number;
  ake: number;
  pmc: number;
  pag: number;
}

export interface UldUnit {
  id: string;
  serial: string;
  type: UldType;
  flight: string;
  dep: StationCode;
  arr: StationCode;
  std: string;
  sta: string;
  pos: string;
  custody: UldCustody;
  dwell: number;
  status: UldStatus;
  tareWeightKg: number;
  ownerCode: string;
  lastInspection: string;
}

export interface MovementRecord {
  id: string;
  timestamp: string;
  uldId: string;
  uldType: UldType;
  movementType: 'Départ' | 'Arrivée' | 'Transfert';
  flight: string;
  dep: StationCode;
  arr: StationCode;
  std: string;
  sta: string;
  pos: string;
  custody: UldCustody;
  operator: string;
}

export interface AuditRecord {
  id: string;
  timestamp: string;
  uldId: string;
  station: StationCode;
  inspector: string;
  checkType: 'Contrôle pré-vol' | 'Inspection structurelle' | 'Réception GHA' | 'Audit inventaire';
  result: 'Conforme' | 'Alerte mineure' | 'Non conforme';
  notes: string;
}
