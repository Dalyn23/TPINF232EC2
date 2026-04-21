import {
  mean,
  median,
  modeFast,
  standardDeviation,
  variance,
  min,
  max,
  quantile,
  interquartileRange,
  sampleSkewness,
  sampleKurtosis,
  sampleCorrelation
} from 'simple-statistics';

import { PCA } from 'ml-pca';
import { kmeans } from 'ml-kmeans';
import MultivariateLinearRegression from 'ml-regression-multivariate-linear';

import { CityData, DescriptiveStats, NumericKeys } from './types';

export function getNumericKeys(): NumericKeys[] {
  return [
    'population',
    'surfaceKm2',
    'densite',
    'indicePollution',
    'espacesVertsPct',
    'transportScore',
    'coutVieIndex',
    'tauxCriminalite',
    'hopitauxPer100k',
    'ecolesPer10k',
    'satisfactionGlobale',
    'temperatureMoy',
    'precipitationsMm',
    'pibParHabitant',
    'tauxChomage'
  ];
}

export function computeDescriptiveStats(values: number[]): DescriptiveStats {
  if (values.length === 0) {
    return {
      n: 0, mean: 0, median: 0, mode: 0, std: 0, variance: 0, 
      min: 0, max: 0, range: 0, q1: 0, q2: 0, q3: 0, 
      iqr: 0, cv: 0, skewness: 0, kurtosis: 0
    };
  }
  
  const m = mean(values);
  const s = standardDeviation(values);
  
  return {
    n: values.length,
    mean: m,
    median: median(values),
    mode: modeFast(values),
    std: s,
    variance: variance(values),
    min: min(values),
    max: max(values),
    range: max(values) - min(values),
    q1: quantile(values, 0.25),
    q2: quantile(values, 0.5),
    q3: quantile(values, 0.75),
    iqr: interquartileRange(values),
    cv: m !== 0 ? (s / m) * 100 : 0,
    skewness: sampleSkewness(values) || 0,
    kurtosis: sampleKurtosis(values) || 0,
  };
}

export function computeCorrelationMatrix(cities: CityData[]) {
  const keys = getNumericKeys();
  const matrix = keys.map(key1 => {
    return keys.map(key2 => {
      if (key1 === key2) return 1;
      const v1 = cities.map(c => c[key1]);
      const v2 = cities.map(c => c[key2]);
      if (v1.length < 2) return 0;
      try {
        return sampleCorrelation(v1, v2);
      } catch {
        return 0;
      }
    });
  });
  return { keys, matrix };
}

export function computeSimpleRegression(cities: CityData[], targetKey: NumericKeys = 'satisfactionGlobale') {
  const keys = getNumericKeys().filter(k => k !== targetKey);
  const y = cities.map(c => c[targetKey]);
  
  return keys.map(key => {
    const x = cities.map(c => c[key]);
    if (x.length < 2) return { key, r2: 0, slope: 0, intercept: 0 };
    
    // Y = mx + b
    const n = x.length;
    const sumX = x.reduce((a, b) => a + b, 0);
    const sumY = y.reduce((a, b) => a + b, 0);
    const sumXY = x.reduce((a, b, i) => a + b * y[i], 0);
    const sumX2 = x.reduce((a, b) => a + b * b, 0);
    
    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;
    
    // R^2
    const yMean = mean(y);
    const ssTot = y.reduce((acc, val) => acc + Math.pow(val - yMean, 2), 0);
    const ssRes = y.reduce((acc, val, i) => {
      const predicted = slope * x[i] + intercept;
      return acc + Math.pow(val - predicted, 2);
    }, 0);
    
    const r2 = ssTot !== 0 ? 1 - (ssRes / ssTot) : 0;
    
    return { key, slope, intercept, r2 };
  }).sort((a, b) => b.r2 - a.r2);
}

export function computeMultipleRegression(cities: CityData[], targetKey: NumericKeys = 'satisfactionGlobale') {
  if (cities.length < 3) return null;
  const features = getNumericKeys().filter(k => k !== targetKey);
  const X = cities.map(c => features.map(f => c[f]));
  const Y = cities.map(c => [c[targetKey]]);
  
  try {
    const mlr = new MultivariateLinearRegression(X, Y);
    // mlr.weights: array of [[intercept], [coef1], [coef2]...]
    const weights = mlr.weights.map(w => w[0]);
    const intercept = weights[0];
    const coefs = weights.slice(1).map((w, i) => ({
      key: features[i],
      weight: w
    })).sort((a, b) => Math.abs(b.weight) - Math.abs(a.weight));
    
    // Calculate naive R2
    const predictions = mlr.predict(X).map(p => p[0]);
    const actuals = Y.map(y => y[0]);
    const yMean = mean(actuals);
    const ssTot = actuals.reduce((acc, val) => acc + Math.pow(val - yMean, 2), 0);
    const ssRes = actuals.reduce((acc, val, i) => acc + Math.pow(val - predictions[i], 2), 0);
    const r2 = ssTot !== 0 ? 1 - (ssRes / ssTot) : 0;

    return { intercept, coefs, r2 };
  } catch (e) {
    return null;
  }
}

export function computePCA(cities: CityData[], nComponents = 2) {
  if (cities.length < 3) return null;
  const keys = getNumericKeys();
  const dataset = cities.map(c => keys.map(k => c[k]));
  
  const pca = new PCA(dataset, { scale: true });
  const projected = pca.predict(dataset, { nComponents });
  
  return {
    components: projected.to2DArray(),
    explainedVariance: pca.getExplainedVariance()
  };
}

export function computeKMeans(cities: CityData[], k = 3) {
  if (cities.length < k) return null;
  const keys = getNumericKeys();
  const dataset = cities.map(c => keys.map(key => c[key]));
  
  // Normalization
  const normalized = dataset.map((row, i) => {
    return row.map((val, j) => {
      const col = dataset.map(d => d[j]);
      const m = mean(col);
      const s = standardDeviation(col);
      return s !== 0 ? (val - m) / s : 0;
    });
  });
  
  const ans = kmeans(normalized, k, { initialization: 'kmeans++' });
  
  return {
    clusters: ans.clusters, // array of assignments
    centroids: ans.centroids // array of objects with centroid info
  };
}

export function detectOutliers(cities: CityData[]) {
  const keys = getNumericKeys();
  const outliers: { cityId: string; cityName: string; key: string; value: number }[] = [];
  
  keys.forEach(key => {
    const values = cities.map(c => c[key]);
    if (values.length < 4) return;
    const q1 = quantile(values, 0.25);
    const q3 = quantile(values, 0.75);
    const iqr = q3 - q1;
    const lower = q1 - 1.5 * iqr;
    const upper = q3 + 1.5 * iqr;
    
    cities.forEach(c => {
      if (c[key] < lower || c[key] > upper) {
        outliers.push({
          cityId: c.id,
          cityName: c.cityName,
          key,
          value: c[key]
        });
      }
    });
  });
  
  return outliers;
}
