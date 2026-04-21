import React, { useState, useRef } from 'react';
import { useData } from '../data';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { csvParse } from 'd3-dsv';
import { CityData } from '../types';

export default function ImportData() {
  const { importCities, loadSample } = useData();
  const [isDragging, setIsDragging] = useState(false);
  const [preview, setPreview] = useState<CityData[] | null>(null);
  const [errorCount, setErrorCount] = useState(0);
  const fileRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const processCSV = (text: string) => {
    try {
      const parsed = csvParse(text);
      let errors = 0;
      const validCities: CityData[] = [];

      parsed.forEach(row => {
        try {
          if (!row.cityName || !row.country) {
             errors++;
             return;
          }
          const city: CityData = {
            id: crypto.randomUUID(),
            cityName: row.cityName as string,
            country: row.country as string,
            population: Number(row.population) || 0,
            surfaceKm2: Number(row.surfaceKm2) || 0,
            densite: Number(row.densite) || (Number(row.population)/Number(row.surfaceKm2)) || 0,
            indicePollution: Number(row.indicePollution) || 0,
            espacesVertsPct: Number(row.espacesVertsPct) || 0,
            transportScore: Number(row.transportScore) || 0,
            coutVieIndex: Number(row.coutVieIndex) || 0,
            tauxCriminalite: Number(row.tauxCriminalite) || 0,
            hopitauxPer100k: Number(row.hopitauxPer100k) || 0,
            ecolesPer10k: Number(row.ecolesPer10k) || 0,
            satisfactionGlobale: Number(row.satisfactionGlobale) || 0,
            temperatureMoy: Number(row.temperatureMoy) || 0,
            precipitationsMm: Number(row.precipitationsMm) || 0,
            pibParHabitant: Number(row.pibParHabitant) || 0,
            tauxChomage: Number(row.tauxChomage) || 0,
            dateCollecte: new Date().toISOString()
          };
          validCities.push(city);
        } catch (e) {
          errors++;
        }
      });

      setPreview(validCities);
      setErrorCount(errors);
    } catch (err) {
      alert("Erreur de lecture du CSV. Vérifiez le format.");
    }
  };

  const handleFile = (file: File) => {
    if (file.size > 5 * 1024 * 1024) {
      alert("Fichier trop grand (Max 5MB)");
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result;
      if (typeof text === 'string') {
        processCSV(text);
      }
    };
    reader.readAsText(file);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const confirmImport = () => {
    if (preview) {
      importCities(preview);
      navigate('/dashboard');
    }
  };

  const injectSample = () => {
    loadSample();
    navigate('/dashboard');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-4">Importer des Données</h1>
      <p className="text-[var(--text-secondary)] mb-8">Importez un fichier CSV contenant les données de vos villes. Les lignes mal formatées seront ignorées.</p>

      <motion.div 
        initial={{y: 20, opacity: 0}}
        animate={{y: 0, opacity: 1}}
        className={`border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-300 ${
          isDragging ? 'border-[var(--color-accent-cyan)] bg-[var(--color-accent-cyan)]/10 scale-[1.02]' : 'border-white/20 bg-white/5 hover:border-[var(--color-accent-purple)]/50 hover:bg-white/10'
        }`}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        onClick={() => fileRef.current?.click()}
      >
         <input type="file" accept=".csv" className="hidden" ref={fileRef} onChange={(e) => e.target.files && handleFile(e.target.files[0])} />
         <div className="text-6xl mb-4 pointer-events-none">📁</div>
         <h3 className="text-xl font-bold mb-2 pointer-events-none">Glissez & Déposez votre CSV ici</h3>
         <p className="text-[var(--text-secondary)] pointer-events-none mb-6">ou cliquez pour parcourir les fichiers (Max 5MB)</p>
         <button className="btn-outline pointer-events-none">Sélectionner un fichier</button>
      </motion.div>

      <div className="mt-8 flex items-center justify-center">
        <div className="h-px bg-white/10 flex-grow"></div>
        <span className="px-4 text-[var(--text-secondary)] uppercase text-xs font-bold tracking-widest">OU</span>
        <div className="h-px bg-white/10 flex-grow"></div>
      </div>

      <div className="mt-8 text-center">
         <button onClick={injectSample} className="btn-primary w-full md:w-auto">
            Charger les données d'exemple (30 Villes)
         </button>
      </div>

      {preview && (
        <motion.div initial={{opacity: 0, y: 20}} animate={{opacity: 1, y: 0}} className="mt-12 glass-card p-6">
          <h2 className="text-xl font-bold mb-2">Prévisualisation de l'import</h2>
          <div className="flex gap-4 mb-4 text-sm">
             <div className="px-3 py-1 bg-green-500/20 text-green-400 rounded-full">{preview.length} villes valides</div>
             {errorCount > 0 && <div className="px-3 py-1 bg-red-500/20 text-red-400 rounded-full">{errorCount} erreurs ignorées</div>}
          </div>
          
          <div className="overflow-x-auto mb-6">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-white/5 text-[var(--text-secondary)]">
                <tr>
                  <th className="p-2">Ville</th>
                  <th className="p-2">Pays</th>
                  <th className="p-2">Population</th>
                  <th className="p-2">Satisfaction</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {preview.slice(0, 5).map((r, i) => (
                  <tr key={i}>
                    <td className="p-2">{r.cityName}</td>
                    <td className="p-2">{r.country}</td>
                    <td className="p-2">{r.population}</td>
                    <td className="p-2">{r.satisfactionGlobale}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {preview.length > 5 && <div className="text-center py-2 text-xs text-gray-500 border-t border-white/5">... et {preview.length - 5} autres lignes</div>}
          </div>

          <div className="flex justify-end gap-4 border-t border-white/10 pt-4">
             <button onClick={() => setPreview(null)} className="btn-outline">Annuler</button>
             <button onClick={confirmImport} className="btn-primary">Confirmer l'importation</button>
          </div>
        </motion.div>
      )}

    </div>
  );
}
