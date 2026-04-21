import { useMemo } from 'react';
import { useData } from '../data';
import { 
  getNumericKeys, computeDescriptiveStats, detectOutliers, 
  computeSimpleRegression, computeMultipleRegression, 
  computePCA, computeKMeans 
} from '../analytics';
import { motion } from 'motion/react';
import { CityData, DescriptiveStats } from '../types';

export default function Analysis() {
  const { cities } = useData();
  const keys = getNumericKeys();

  const statsBreakdown = useMemo(() => {
    return keys.map(k => {
      const vals = cities.map(c => c[k as keyof CityData] as number);
      return { key: k, stats: computeDescriptiveStats(vals) };
    });
  }, [cities]);

  const outliers = useMemo(() => detectOutliers(cities), [cities]);
  
  const simpleReg = useMemo(() => computeSimpleRegression(cities, 'satisfactionGlobale'), [cities]);
  const multReg = useMemo(() => computeMultipleRegression(cities, 'satisfactionGlobale'), [cities]);
  const pca = useMemo(() => computePCA(cities, 2), [cities]);
  const kmeans = useMemo(() => computeKMeans(cities, 3), [cities]);

  if (cities.length === 0) {
    return (
      <div className="flex justify-center mt-20 text-[var(--text-secondary)]">Veuillez ajouter des données d'abord.</div>
    )
  }

  const exportCSV = () => {
    let csvStr = 'Variable,N,Moyenne,Médiane,EcartType,Min,Max\n';
    statsBreakdown.forEach(s => {
      csvStr += `${s.key},${s.stats.n},${s.stats.mean.toFixed(2)},${s.stats.median.toFixed(2)},${s.stats.std.toFixed(2)},${s.stats.min},${s.stats.max}\n`;
    });
    
    csvStr += '\nOutliers\nVille,Variable,Valeur\n';
    outliers.forEach(o => {
      csvStr += `${o.cityName},${o.key},${o.value}\n`;
    });

    const blob = new Blob([csvStr], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'urbanpulse_analysis.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-12 mb-20">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold mb-2">Analyse Descriptive Détaillée</h1>
          <p className="text-[var(--text-secondary)]">Exploration mathématique approfondie des données urbaines</p>
        </div>
        <button onClick={exportCSV} className="btn-primary">Télécharger le Rapport CSV</button>
      </div>

      {/* Tableaux Stats */}
      <motion.section initial={{y: 20, opacity: 0}} whileInView={{y: 0, opacity: 1}} viewport={{once: true}} className="glass-card p-6 overflow-hidden">
        <h2 className="text-xl font-bold mb-4">Statistiques par Variable</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-white/5 text-[var(--text-secondary)]">
              <tr>
                <th className="p-4 font-medium rounded-tl-lg">Variable</th>
                <th className="p-4 font-medium">n</th>
                <th className="p-4 font-medium">Moy.</th>
                <th className="p-4 font-medium">Médiane</th>
                <th className="p-4 font-medium">Ecart-T</th>
                <th className="p-4 font-medium">Min</th>
                <th className="p-4 font-medium">Max</th>
                <th className="p-4 font-medium">CV %</th>
                <th className="p-4 font-medium">Skewness</th>
                <th className="p-4 font-medium rounded-tr-lg">Kurtosis</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {statsBreakdown.map((row, i) => (
                <tr key={i} className="hover:bg-white/5 transition-colors">
                  <td className="p-4 font-medium">{row.key}</td>
                  <td className="p-4 text-gray-400">{row.stats.n}</td>
                  <td className="p-4 text-gray-400">{row.stats.mean.toFixed(2)}</td>
                  <td className="p-4 text-gray-400">{row.stats.median.toFixed(2)}</td>
                  <td className="p-4 text-gray-400">{row.stats.std.toFixed(2)}</td>
                  <td className="p-4 text-gray-400">{row.stats.min}</td>
                  <td className="p-4 text-gray-400">{row.stats.max}</td>
                  <td className="p-4 text-gray-400">{row.stats.cv.toFixed(1)}%</td>
                  <td className="p-4 text-gray-400">{row.stats.skewness.toFixed(2)}</td>
                  <td className="p-4 text-gray-400">{row.stats.kurtosis.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.section>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Outliers */}
        <motion.section initial={{y: 20, opacity: 0}} whileInView={{y: 0, opacity: 1}} viewport={{once: true}} className="glass-card p-6">
          <h2 className="text-xl font-bold mb-4">Valeurs Aberrantes (Outliers)</h2>
          <p className="text-sm text-gray-400 mb-4">Détectées via la méthode de l'Intervalle Interquartile (1.5 * IQR)</p>
          {outliers.length === 0 ? (
            <p className="text-green-400 p-4 bg-green-500/10 rounded-lg border border-green-500/20">Aucune valeur aberrante détectée dans ce jeu de données.</p>
          ) : (
            <ul className="space-y-2 max-h-60 overflow-y-auto pr-2">
              {outliers.map((o, idx) => (
                <li key={idx} className="bg-white/5 p-3 rounded text-sm flex justify-between items-center border border-white/5">
                  <span className="font-bold text-pink-400">{o.cityName}</span>
                  <span className="text-gray-300">{o.key}</span>
                  <span className="font-mono bg-black/50 px-2 py-1 rounded">{o.value}</span>
                </li>
              ))}
            </ul>
          )}
        </motion.section>

        {/* Interpretations */}
        <motion.section initial={{y: 20, opacity: 0}} whileInView={{y: 0, opacity: 1}} viewport={{once: true}} className="glass-card p-6">
          <h2 className="text-xl font-bold mb-4">Interprétations Automatiques</h2>
          <div className="space-y-4 text-sm text-gray-300">
            {statsBreakdown.filter(s => Math.abs(s.stats.skewness) > 1 || s.stats.cv > 50).slice(0, 5).map((s, i) => (
              <div key={i} className="border-l-2 border-[var(--color-accent-cyan)] pl-4">
                <span className="font-bold text-white">{s.key} : </span>
                {Math.abs(s.stats.skewness) > 1 && (
                  <span>La distribution est fortement asymétrique ({s.stats.skewness > 1 ? 'à droite' : 'à gauche'}) avec un Skewness de {s.stats.skewness.toFixed(2)}. </span>
                )}
                {s.stats.cv > 50 && (
                  <span>La dispersion relative est très élevée (CV = {s.stats.cv.toFixed(0)}%), indiquant une forte hétérogénéité entre les villes.</span>
                )}
              </div>
            ))}
            {statsBreakdown.every(s => Math.abs(s.stats.skewness) <= 1 && s.stats.cv <= 50) && (
              <p>Toutes les variables présentent une distribution symétrique et une dispersion maîtrisée.</p>
            )}
          </div>
        </motion.section>
      </div>

      {/* Regressions */}
      <motion.section initial={{y: 20, opacity: 0}} whileInView={{y: 0, opacity: 1}} viewport={{once: true}} className="glass-card p-6">
        <h2 className="text-xl font-bold mb-4">Régression (Cible : Satisfaction Globale)</h2>
        <div className="grid md:grid-cols-2 gap-8">
          <div>
            <h3 className="text-lg font-semibold mb-3 text-purple-300">Régression Simple (Top variables)</h3>
            <div className="space-y-2">
              {simpleReg.slice(0, 5).map((reg, i) => (
                <div key={reg.key} className="flex justify-between items-center bg-white/5 p-3 rounded text-sm">
                  <span>{reg.key}</span>
                  <div className="flex flex-col items-end">
                    <span className="text-[var(--color-accent-cyan)] font-mono">R² = {reg.r2.toFixed(3)}</span>
                    <span className="text-xs text-gray-500">Pente: {reg.slope.toFixed(4)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-3 text-pink-300">Régression Multiple Globale</h3>
            {multReg ? (
              <div className="bg-white/5 p-5 rounded border border-white/10">
                <div className="text-xl font-mono text-[var(--color-accent-pink)] mb-4">R² Model = {multReg.r2.toFixed(3)}</div>
                <div className="text-sm text-gray-400 mb-2">Equation (Y = aX1 + bX2 ... + c)</div>
                <div className="bg-black/50 p-3 rounded font-mono text-xs overflow-x-auto whitespace-normal">
                  Y = {multReg.intercept.toFixed(2)} 
                  {multReg.coefs.slice(0, 4).map(c => (
                    <span key={c.key}>
                      {c.weight > 0 ? ' + ' : ' - '} {Math.abs(c.weight).toFixed(3)}*{c.key}
                    </span>
                  ))}
                  <span> ...</span>
                </div>
              </div>
            ) : (
               <p className="text-sm text-gray-500">Pas assez de données pour régresser (min 3).</p>
            )}
          </div>
        </div>
      </motion.section>

      {/* CLUSTERING KMEANS */}
      <motion.section initial={{y: 20, opacity: 0}} whileInView={{y: 0, opacity: 1}} viewport={{once: true}} className="glass-card p-6">
        <h2 className="text-xl font-bold mb-4">Classification K-Means (K=3)</h2>
        {kmeans ? (
          <div className="grid md:grid-cols-3 gap-4 text-sm">
            {[0, 1, 2].map(clusterId => {
              const clusterCities = cities.filter((_, i) => kmeans.clusters[i] === clusterId);
              return (
                <div key={clusterId} className="bg-white/5 p-4 rounded border-t-2" style={{borderColor: clusterId===0?'#00d4ff' : clusterId===1?'#7c3aed' : '#f472b6'}}>
                  <h3 className="font-bold mb-2">Cluster {clusterId + 1} ({clusterCities.length} villes)</h3>
                  <div className="flex flex-wrap gap-1 mb-4">
                    {clusterCities.map(c => (
                      <span key={c.id} className="px-2 py-1 bg-black/40 rounded text-xs">{c.cityName}</span>
                    ))}
                  </div>
                  {clusterCities.length > 0 && (
                    <div className="text-xs text-gray-400 space-y-1 border-t border-white/10 pt-2">
                       <div>Sat. moy: {(clusterCities.reduce((a,b)=>a+b.satisfactionGlobale,0)/clusterCities.length).toFixed(1)}/10</div>
                       <div>Pol. moy: {(clusterCities.reduce((a,b)=>a+b.indicePollution,0)/clusterCities.length).toFixed(1)}</div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-sm text-gray-500">Pas assez de données.</p>
        )}
      </motion.section>
    </div>
  );
}
