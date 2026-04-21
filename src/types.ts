export interface CityData {
  id: string;
  cityName: string;
  country: string;
  population: number;
  surfaceKm2: number;
  densite: number; 
  indicePollution: number;
  espacesVertsPct: number;
  transportScore: number;
  coutVieIndex: number;
  tauxCriminalite: number; 
  hopitauxPer100k: number;
  ecolesPer10k: number;
  satisfactionGlobale: number; 
  temperatureMoy: number; 
  precipitationsMm: number;
  pibParHabitant: number;
  tauxChomage: number;
  dateCollecte: string;
}

export type NumericKeys = keyof Omit<CityData, 'id' | 'cityName' | 'country' | 'dateCollecte'>;

export interface DescriptiveStats {
  n: number;
  mean: number;
  median: number;
  mode: number;
  std: number;
  variance: number;
  min: number;
  max: number;
  range: number;
  q1: number;
  q2: number;
  q3: number;
  iqr: number;
  cv: number; 
  skewness: number;
  kurtosis: number;
}
