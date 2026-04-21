import React, { createContext, useContext, useState, ReactNode } from 'react';
import { CityData } from './types';
import { SAMPLE_CITIES } from './sample_cities';

interface DataContextType {
  cities: CityData[];
  addCity: (city: CityData) => void;
  deleteCity: (id: string) => void;
  loadSample: () => void;
  importCities: (newCities: CityData[]) => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: ReactNode }) {
  const [cities, setCities] = useState<CityData[]>([]);

  const addCity = (city: CityData) => {
    setCities(prev => [...prev, city]);
  };

  const deleteCity = (id: string) => {
    setCities(prev => prev.filter(c => c.id !== id));
  };

  const loadSample = () => {
    setCities(SAMPLE_CITIES);
  };

  const importCities = (newCities: CityData[]) => {
    setCities(prev => [...prev, ...newCities]);
  };

  return (
    <DataContext.Provider value={{ cities, addCity, deleteCity, loadSample, importCities }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}
