export type EmotionType = 'joy' | 'sadness' | 'anger' | 'calm' | 'anxiety' | 'wonder';

export interface EmotionEntry {
  id: string;
  timestamp: number;
  content: string;
  type: EmotionType;
  intensity: number; // 1-10
}

export interface Species {
  id: string;
  name: string;
  description: string;
  rarity: 'COMMON' | 'RARE' | 'LEGENDARY';
  baseColor: string;
  accentColor: string;
  requiredEmotions: EmotionType[];
  imageUrl: string;
  discoveryRegionId?: string;
}

export interface GrowthFrame {
  day: number;
  color: string;
  note: string;
  description: string;
}

export interface PlantInstance {
  id: string;
  speciesId: string;
  stage: 'seed' | 'sprout' | 'bud' | 'bloom' | 'evolved';
  status: 'stable' | 'digesting' | 'evolving' | 'dormant';
  lastFedAt: number;
  totalNutrients: number;
  growthProgress: number; // 0-100
  survivalHabit?: string; // 生存习性
  resistanceValue?: number; // 环境抵抗力
  observerDiary?: string; // 观察者日记
  cycleLength: 7 | 14;
  cycleStartDate: number;
  isCycleComplete: boolean;
  discoveryRegionId?: string;
  growthFrames?: GrowthFrame[];
  interactionHistory?: InteractionRecord[];
}

export interface NarrativeFragment {
  id: string;
  title: string;
  content: string;
  discoveredAt: number;
}

export type RegionType = "SPECIES" | "NARRATIVE" | "HIDDEN_DIALOGUE";

export interface Region {
  id: string;
  name: string;
  type: RegionType;
  x: number; // Percentage 0-100
  y: number; // Percentage 0-100
  connections: string[]; // IDs of adjacent regions
  discoveryId?: string; // Species ID or Fragment ID
  hiddenDialogue?: string[]; // Special dialogue lines
}

export interface AppSettings {
  cycleLength: 7 | 14;
  whiteNoise: boolean;
  assistantIntervention: number; // 0-1 (Objective Diagnosis <-> Emotional Empathy)
  botName: string;
}

export interface InteractionRecord {
  id: string;
  timestamp: number;
  userInput: string;
  botResponse: string;
  emotionType?: EmotionType;
  plantId?: string;
}

export interface AppState {
  currentPlant: PlantInstance | null;
  unlockedRegions: string[];
  fragments: NarrativeFragment[];
  explorationAvailable: boolean;
  lastOpenTimestamp: number;
  lastEventTimestamp: number;
  lastEventType?: string;
  daysInGreenhouse: number;
  lastInput?: string;
  archivedPlants?: PlantInstance[]; // Added for archived plants
  interactionHistory?: InteractionRecord[];
}

export interface AnalysisReport {
  id: string;
  timestamp: number;
  summary: string;
  fertilizerAnalysis: string;
  microAction: string;
  moodTrend: EmotionType;
  survivalHabit: string;
  resistanceValue: number;
  observerDiary: string;
  deeperChat?: { role: 'bot' | 'user'; content: string }[];
}
