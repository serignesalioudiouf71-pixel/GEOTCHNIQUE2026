export enum Role {
  ADMIN = 'Admin',
  PROJECT_MANAGER = 'Chef de Projet',
  GEOTECHNICIAN = 'Géotechnicien',
  LAB_TECH = 'Technicien Labo',
}

export enum SurveyType {
  SPT = 'SPT (Standard Penetration Test)',
  CPT = 'CPT (Cone Penetration Test)',
  CORE = 'Carottage',
  PRESSIOMETER = 'Essai Pressiométrique',
}

export enum SampleStatus {
  COLLECTED = 'Prélevé',
  SENT = 'Envoyé',
  RECEIVED = 'Reçu Labo',
  ANALYZED = 'Analysé',
  VALIDATED = 'Validé',
}

export interface GPS {
  lat: number;
  lon: number;
  elevation?: number;
}

export interface Project {
  id: string;
  name: string;
  client: string;
  location: string;
  status: 'Active' | 'Completed' | 'Planning';
  sites: Site[];
}

export interface Site {
  id: string;
  projectId: string;
  name: string;
  gps: GPS;
}

export interface Survey {
  id: string;
  siteId: string;
  code: string; // e.g., S-01
  type: SurveyType;
  date: string;
  operator: string;
  depthTotal: number;
  gps: GPS;
  status: 'Draft' | 'Synced' | 'Conflict';
  intervals: SurveyInterval[];
}

export interface SurveyInterval {
  id: string;
  depthFrom: number;
  depthTo: number;
  description?: string; // Lithology
  data: SPTData | CPTData | CoreData | any;
}

export interface SPTData {
  blows1: number;
  blows2: number;
  blows3: number;
  nValue: number;
}

export interface CPTData {
  qc: number; // Cone resistance
  fs: number; // Sleeve friction
  u2: number; // Pore pressure
}

export interface CoreData {
  rqd: number;
  recovery: number;
}

export interface Sample {
  id: string;
  surveyId: string;
  depth: number;
  type: string; // Bag, Shelby, Core
  status: SampleStatus;
  labResults?: LabResult;
}

export interface LabResult {
  waterContent?: number;
  liquidLimit?: number;
  plasticLimit?: number;
  plasticityIndex?: number;
  soilClass?: string;
  cbr?: number;
}
