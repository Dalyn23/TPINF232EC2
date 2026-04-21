import { useMemo } from 'react';
import { useData } from '../data';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip as ReTooltip, ResponsiveContainer, Cell,
  ScatterChart, Scatter, CartesianGrid, ZAxis,
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  PieChart, Pie, Cell as PieCell
} from 'recharts';
import { computeMultipleRegression, computePCA, computeKMeans, getNumericKeys, computeCorrelationMatrix } from '../analytics';
import { motion } from 'motion/react';
import { CityData } from '../types';

export default function Dashboard() {
  const { cities } = useData();

  if (cities.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className="text-6xl mb-4">📭</div>
        <h2 className="text-2xl font-bold mb-2">Aucune donnée disponible</h2>
        <p className="text-[var(--text-secondary)]">Veuillez collecter ou importer des données pour voir le dashboard.</p>
      </div>
    );
  }

  // 1. Top 10 Satisfaction (Bar Horizontal)
  const top10 = useMemo(() => {
    return [...cities]
      .sort((a, b) => b.satisfactionGlobale - a.satisfactionGlobale)
      .slice(0, 10).map(c => ({ name: c.cityName, satisfaction: c.satisfactionGlobale }));
  }, [cities]);

  // 2. Scatter Pollution vs Satisfaction
  const scatterData = useMemo(() => {
    return cities.map(c => ({
      x: c.indicePollution,
      y: c.satisfactionGlobale,
      name: c.cityName
    }));
  }, [cities]);

  // 3. Radar : Average profile
  const radarData = useMemo(() => {
    const keys = ['transportScore', 'satisfactionGlobale', 'espacesVertsPct', 'coutVieIndex', 'indicePollution'];
    const count = cities.length;
    return keys.map(k => {
      let maxVal = Math.max(...cities.map(c => c[k as keyof CityData] as number));
      if (maxVal === 0) maxVal = 1;
      const sum = cities.reduce((a, b) => a + (b[k as keyof CityData] as number), 0);
      return {
        subject: k,
        A: (sum / count) / maxVal * 100, // normalized to 100
        fullMark: 100
      };
    });
  }, [cities]);

  // 6. Doughnut Quality
  const doughnutData = useMemo(() => {
    const counts = { 'Excellente (>8)': 0, 'Moyenne (5-8)': 0, 'Faible (<5)': 0 };
    cities.forEach(c => {
      if (c.satisfactionGlobale > 8) counts['Excellente (>8)']++;
      else if (c.satisfactionGlobale >= 5) counts['Moyenne (5-8)']++;
      else counts['Faible (<5)']++;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [cities]);
  const COLORS = ['#00d4ff', '#7c3aed', '#f472b6'];

  // 7. PCA 
  const pcaData = useMemo(() => {
    const pca = computePCA(cities, 2);
    const kmeansResult = computeKMeans(cities, 3);
    if (!pca || !kmeansResult) return [];
    
    return pca.components.map((coords, i) => ({
      x: coords[0],
      y: coords[1],
      cluster: kmeansResult.clusters[i],
      name: cities[i].cityName
    }));
  }, [cities]);

  // 8. Multiple Regression
  const mlrData = useMemo(() => {
    const res = computeMultipleRegression(cities, 'satisfactionGlobale');
    if (!res) return [];
    return res.coefs.slice(0, 8).map(c => ({ name: c.key, weight: c.weight }));
  }, [cities]);

  // 5. Correl Matrix Mini (we'll just show strong correlations)
  const topCorrelations = useMemo(() => {
    if (cities.length < 3) return [];
    const mat = computeCorrelationMatrix(cities);
    const arr: {k1: string, k2: string, v: number}[] = [];
    for(let i=0; i<mat.keys.length; i++) {
        for(let j=i+1; j<mat.keys.length; j++) {
            if(Math.abs(mat.matrix[i][j]) > 0.5) {
                arr.push({k1: mat.keys[i], k2: mat.keys[j], v: mat.matrix[i][j]});
            }
        }
    }
    return arr.sort((a,b) => Math.abs(b.v) - Math.abs(a.v)).slice(0, 5);
  }, [cities]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold mb-2">Tableau de Bord</h1>
          <p className="text-[var(--text-secondary)]">Visualisations et modélisations statistiques ({cities.length} villes)</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        
        {/* Top 10 Satisfaction */}
        <motion.div initial={{y: 20, opacity: 0}} animate={{y: 0, opacity: 1}} className="glass-card p-6 lg:col-span-2">
          <h3 className="text-lg font-bold mb-4">Top 10 : Villes par Satisfaction</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart layout="vertical" data={top10} margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                <XAxis type="number" domain={[0, 10]} stroke="#8888a0" />
                <YAxis dataKey="name" type="category" stroke="#8888a0" width={80} />
                <ReTooltip cursor={{fill: 'rgba(255,255,255,0.05)'}} contentStyle={{backgroundColor: '#12121a', border: '1px solid #ffffff1a'}} />
                <Bar dataKey="satisfaction" radius={[0, 4, 4, 0]}>
                  {top10.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={`url(#colorGradient)`} />
                  ))}
                </Bar>
                <defs>
                  <linearGradient id="colorGradient" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#00d4ff" />
                    <stop offset="100%" stopColor="#7c3aed" />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Doughnut Categories */}
        <motion.div initial={{y: 20, opacity: 0}} animate={{y: 0, opacity: 1}} transition={{delay: 0.1}} className="glass-card p-6">
          <h3 className="text-lg font-bold mb-4">Répartition Qualité</h3>
          <div className="h-[300px] w-full">
             <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={doughnutData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                    {doughnutData.map((entry, index) => (
                      <PieCell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <ReTooltip contentStyle={{backgroundColor: '#12121a', border: '1px solid #ffffff1a'}} />
                </PieChart>
             </ResponsiveContainer>
             <div className="flex justify-center gap-4 text-xs">
                {doughnutData.map((d, i) => (
                  <div key={d.name} className="flex items-center gap-1">
                    <div className="w-3 h-3 rounded-full" style={{backgroundColor: COLORS[i]}}></div>
                    <span className="text-gray-400">{d.name}</span>
                  </div>
                ))}
             </div>
          </div>
        </motion.div>

        {/* Scatter Pollution vs Sat */}
        <motion.div initial={{y: 20, opacity: 0}} animate={{y: 0, opacity: 1}} transition={{delay: 0.2}} className="glass-card p-6">
          <h3 className="text-lg font-bold mb-4">Pollution vs Satisfaction</h3>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff1a" />
                <XAxis type="number" dataKey="x" name="Pollution" stroke="#8888a0" />
                <YAxis type="number" dataKey="y" name="Satisfaction" stroke="#8888a0" domain={[0, 10]} />
                <ZAxis type="category" dataKey="name" name="Ville" />
                <ReTooltip cursor={{strokeDasharray: '3 3'}} contentStyle={{backgroundColor: '#12121a', border: '1px solid #ffffff1a'}} />
                <Scatter name="Villes" data={scatterData} fill="#f472b6" />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Radar Profile */}
        <motion.div initial={{y: 20, opacity: 0}} animate={{y: 0, opacity: 1}} transition={{delay: 0.3}} className="glass-card p-6">
          <h3 className="text-lg font-bold mb-4">Profil Urbain Moyen</h3>
          <div className="h-[250px] w-full">
             <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                <PolarGrid stroke="#ffffff33" />
                <PolarAngleAxis dataKey="subject" tick={{fill: '#8888a0', fontSize: 10}} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                <Radar name="Moyenne" dataKey="A" stroke="#00d4ff" fill="#00d4ff" fillOpacity={0.3} />
                <ReTooltip contentStyle={{backgroundColor: '#12121a', border: '1px solid #ffffff1a'}} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Strongest Correlations */}
        <motion.div initial={{y: 20, opacity: 0}} animate={{y: 0, opacity: 1}} transition={{delay: 0.4}} className="glass-card p-6">
          <h3 className="text-lg font-bold mb-4">Corrélations Fortes</h3>
          <div className="space-y-4">
            {topCorrelations.map((c, idx) => (
              <div key={idx} className="flex items-center justify-between">
                <div className="text-sm">
                  <span className="text-blue-300">{c.k1.slice(0,10)}</span>
                  <span className="text-gray-500 mx-2">vs</span>
                  <span className="text-purple-300">{c.k2.slice(0,10)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-20 h-2 bg-gray-800 rounded-full overflow-hidden">
                    <div 
                      className={`h-full ${c.v > 0 ? 'bg-green-500' : 'bg-red-500'}`} 
                      style={{width: `${Math.abs(c.v) * 100}%`}}
                    ></div>
                  </div>
                  <span className="text-xs font-mono">{c.v.toFixed(2)}</span>
                </div>
              </div>
            ))}
            {topCorrelations.length === 0 && <p className="text-sm text-gray-500">Pas assez de données valides</p>}
          </div>
        </motion.div>

        {/* PCA Projection */}
        <motion.div initial={{y: 20, opacity: 0}} animate={{y: 0, opacity: 1}} transition={{delay: 0.5}} className="glass-card p-6 lg:col-span-2">
          <h3 className="text-lg font-bold mb-4">Projection K-Means & PCA (2D)</h3>
          <p className="text-xs text-gray-400 mb-2">Les villes sont projetées selon leurs composantes principales et colorées par cluster K-Means (K=3).</p>
          <div className="h-[300px] w-full">
            {pcaData.length > 0 ? (
               <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart margin={{ top: 10, right: 20, bottom: 10, left: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff1a" />
                    <XAxis type="number" dataKey="x" name="PC 1" stroke="#8888a0" />
                    <YAxis type="number" dataKey="y" name="PC 2" stroke="#8888a0" />
                    <ZAxis type="category" dataKey="name" name="Ville" />
                    <ReTooltip cursor={{strokeDasharray: '3 3'}} contentStyle={{backgroundColor: '#12121a', border: '1px solid #ffffff1a'}} />
                    <Scatter name="Cluster 1" data={pcaData.filter(d => d.cluster === 0)} fill="#00d4ff" />
                    <Scatter name="Cluster 2" data={pcaData.filter(d => d.cluster === 1)} fill="#7c3aed" />
                    <Scatter name="Cluster 3" data={pcaData.filter(d => d.cluster === 2)} fill="#f472b6" />
                  </ScatterChart>
               </ResponsiveContainer>
            ) : (
               <div className="h-full flex items-center justify-center text-gray-500">Nécessite au moins 3 villes pour le PCA.</div>
            )}
          </div>
        </motion.div>

        {/* MLR Coefficients */}
        <motion.div initial={{y: 20, opacity: 0}} animate={{y: 0, opacity: 1}} transition={{delay: 0.6}} className="glass-card p-6">
          <h3 className="text-lg font-bold mb-4">Régression Multiple</h3>
          <p className="text-xs text-gray-400 mb-4">Impact des variables sur la Satisfaction</p>
          <div className="h-[260px] w-full">
            {mlrData.length > 0 ? (
               <ResponsiveContainer width="100%" height="100%">
                <BarChart layout="vertical" data={mlrData} margin={{ top: 5, right: 10, left: 40, bottom: 5 }}>
                  <XAxis type="number" stroke="#8888a0" />
                  <YAxis dataKey="name" type="category" stroke="#8888a0" width={100} tick={{fontSize: 10}} />
                  <ReTooltip cursor={{fill: 'rgba(255,255,255,0.05)'}} contentStyle={{backgroundColor: '#12121a', border: '1px solid #ffffff1a'}} />
                  <Bar dataKey="weight">
                    {mlrData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.weight > 0 ? '#00d4ff' : '#f472b6'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
                <div className="h-full flex items-center justify-center text-gray-500">Nécessite au moins 3 villes.</div>
            )}
          </div>
        </motion.div>

      </div>
    </div>
  );
}
