import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useData } from '../data';
import { useNavigate } from 'react-router-dom';

export default function Collect() {
  const [step, setStep] = useState(1);
  const { addCity } = useData();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    cityName: '',
    country: '',
    population: '',
    surfaceKm2: '',
    indicePollution: '',
    espacesVertsPct: '',
    transportScore: '',
    coutVieIndex: '',
    tauxCriminalite: '',
    hopitauxPer100k: '',
    ecolesPer10k: '',
    satisfactionGlobale: '',
    temperatureMoy: '',
    precipitationsMm: '',
    pibParHabitant: '',
    tauxChomage: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    // Clear error
    if (errors[e.target.name]) {
      setErrors(prev => ({ ...prev, [e.target.name]: '' }));
    }
  };

  const validateStep = (currentStep: number) => {
    const newErrors: Record<string, string> = {};
    if (currentStep === 1) {
      if (!formData.cityName) newErrors.cityName = 'Requis';
      if (!formData.country) newErrors.country = 'Requis';
      if (!formData.population || isNaN(Number(formData.population))) newErrors.population = 'Nombre valide requis';
      if (!formData.surfaceKm2 || isNaN(Number(formData.surfaceKm2))) newErrors.surfaceKm2 = 'Nombre valide requis';
    } else if (currentStep === 2) {
      if (!formData.indicePollution || isNaN(Number(formData.indicePollution))) newErrors.indicePollution = 'Requis (0-100)';
      if (!formData.espacesVertsPct || isNaN(Number(formData.espacesVertsPct))) newErrors.espacesVertsPct = 'Requis (%)';
      if (!formData.transportScore || isNaN(Number(formData.transportScore))) newErrors.transportScore = 'Requis (0-10)';
      if (!formData.coutVieIndex || isNaN(Number(formData.coutVieIndex))) newErrors.coutVieIndex = 'Requis';
      if (!formData.tauxCriminalite || isNaN(Number(formData.tauxCriminalite))) newErrors.tauxCriminalite = 'Requis';
    } else if (currentStep === 3) {
      const remaining = ['hopitauxPer100k', 'ecolesPer10k', 'satisfactionGlobale', 'temperatureMoy', 'precipitationsMm', 'pibParHabitant', 'tauxChomage'];
      remaining.forEach(field => {
        if (!formData[field as keyof typeof formData] || isNaN(Number(formData[field as keyof typeof formData]))) {
          newErrors[field] = 'Nombre valide requis';
        }
      });
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep(s => s + 1);
    }
  };

  const handlePrev = () => {
    setStep(s => Math.max(1, s - 1));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateStep(3)) {
      const newCity = {
        id: crypto.randomUUID(),
        cityName: formData.cityName,
        country: formData.country,
        population: Number(formData.population),
        surfaceKm2: Number(formData.surfaceKm2),
        densite: Number(formData.population) / Number(formData.surfaceKm2),
        indicePollution: Number(formData.indicePollution),
        espacesVertsPct: Number(formData.espacesVertsPct),
        transportScore: Number(formData.transportScore),
        coutVieIndex: Number(formData.coutVieIndex),
        tauxCriminalite: Number(formData.tauxCriminalite),
        hopitauxPer100k: Number(formData.hopitauxPer100k),
        ecolesPer10k: Number(formData.ecolesPer10k),
        satisfactionGlobale: Number(formData.satisfactionGlobale),
        temperatureMoy: Number(formData.temperatureMoy),
        precipitationsMm: Number(formData.precipitationsMm),
        pibParHabitant: Number(formData.pibParHabitant),
        tauxChomage: Number(formData.tauxChomage),
        dateCollecte: new Date().toISOString()
      };
      
      addCity(newCity);
      setSuccess(true);
      setTimeout(() => {
        navigate('/dashboard');
      }, 2000);
    }
  };

  const steps = [
    { title: "Général", desc: "Infos de base" },
    { title: "Indicateurs QLV", desc: "Qualité de vie" },
    { title: "Socio-éco", desc: "Économie & Climat" }
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Nouvelle Ville</h1>
        <p className="text-[var(--text-secondary)]">Ajoutez une nouvelle ville à la base de données analysée.</p>
      </div>

      {success ? (
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="glass-card p-12 text-center flex flex-col items-center justify-center min-h-[400px]"
        >
          <div className="w-20 h-20 bg-green-500/20 text-green-400 rounded-full flex items-center justify-center text-4xl mb-6">
            ✓
          </div>
          <h2 className="text-2xl font-bold mb-2">Ville ajoutée avec succès !</h2>
          <p className="text-[var(--text-secondary)]">Redirection vers le dashboard...</p>
        </motion.div>
      ) : (
        <div className="glass-card p-8">
          <div className="flex justify-between mb-8 relative">
            <div className="absolute top-1/2 left-0 right-0 h-1 bg-white/10 -z-10 -translate-y-1/2 rounded-full overflow-hidden">
              <motion.div 
                className="h-full bg-gradient-to-r from-[var(--color-accent-cyan)] to-[var(--color-accent-purple)]"
                initial={{ width: 0 }}
                animate={{ width: `${((step - 1) / 2) * 100}%` }}
                transition={{ duration: 0.4 }}
              />
            </div>
            {steps.map((s, i) => (
              <div key={i} className="flex flex-col items-center">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg mb-2 transition-colors duration-300 ${
                  step >= i + 1 ? 'bg-[var(--color-accent-purple)] text-white shadow-[0_0_15px_rgba(124,58,237,0.5)]' : 'bg-[#12121a] border border-white/20 text-gray-500'
                }`}>
                  {i + 1}
                </div>
                <div className="text-xs font-semibold">{s.title}</div>
              </div>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="mt-12 min-h-[300px] flex flex-col">
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ x: 20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -20, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="flex-grow space-y-6"
              >
                {step === 1 && (
                  <div className="grid md:grid-cols-2 gap-6">
                    <InputField label="Nom de la ville" name="cityName" value={formData.cityName} onChange={handleChange} error={errors.cityName} tooltip="Le nom officiel de la ville" />
                    <InputField label="Pays" name="country" value={formData.country} onChange={handleChange} error={errors.country} />
                    <InputField label="Population" name="population" value={formData.population} onChange={handleChange} error={errors.population} type="number" tooltip="Nombre total d'habitants" />
                    <InputField label="Surface (km²)" name="surfaceKm2" value={formData.surfaceKm2} onChange={handleChange} error={errors.surfaceKm2} type="number" />
                  </div>
                )}
                
                {step === 2 && (
                  <div className="grid md:grid-cols-2 gap-6">
                    <InputField label="Indice de Pollution (0-100)" name="indicePollution" value={formData.indicePollution} onChange={handleChange} error={errors.indicePollution} type="number" />
                    <InputField label="Espaces Verts (%)" name="espacesVertsPct" value={formData.espacesVertsPct} onChange={handleChange} error={errors.espacesVertsPct} type="number" />
                    <InputField label="Score Transport (0-10)" name="transportScore" value={formData.transportScore} onChange={handleChange} error={errors.transportScore} type="number" />
                    <InputField label="Indice du coût de vie" name="coutVieIndex" value={formData.coutVieIndex} onChange={handleChange} error={errors.coutVieIndex} type="number" tooltip="Référence 100 = New York" />
                    <InputField label="Taux Criminalité (/100k hab)" name="tauxCriminalite" value={formData.tauxCriminalite} onChange={handleChange} error={errors.tauxCriminalite} type="number" />
                  </div>
                )}

                {step === 3 && (
                  <div className="grid md:grid-cols-2 gap-6">
                    <InputField label="Hôpitaux pour 100k hab" name="hopitauxPer100k" value={formData.hopitauxPer100k} onChange={handleChange} error={errors.hopitauxPer100k} type="number" />
                    <InputField label="Écoles pour 10k hab" name="ecolesPer10k" value={formData.ecolesPer10k} onChange={handleChange} error={errors.ecolesPer10k} type="number" />
                    <InputField label="Satisfaction Globale (1-10)" name="satisfactionGlobale" value={formData.satisfactionGlobale} onChange={handleChange} error={errors.satisfactionGlobale} type="number" />
                    <InputField label="Température Moyenne (°C)" name="temperatureMoy" value={formData.temperatureMoy} onChange={handleChange} error={errors.temperatureMoy} type="number" />
                    <InputField label="Précipitations (mm/an)" name="precipitationsMm" value={formData.precipitationsMm} onChange={handleChange} error={errors.precipitationsMm} type="number" />
                    <InputField label="PIB par Habitant ($)" name="pibParHabitant" value={formData.pibParHabitant} onChange={handleChange} error={errors.pibParHabitant} type="number" />
                    <InputField label="Taux Chômage (%)" name="tauxChomage" value={formData.tauxChomage} onChange={handleChange} error={errors.tauxChomage} type="number" />
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            <div className="mt-10 pt-6 border-t border-white/10 flex justify-between">
              <button
                type="button"
                onClick={handlePrev}
                disabled={step === 1}
                className={`btn-outline ${step === 1 ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                Précédent
              </button>
              
              {step < 3 ? (
                <button type="button" onClick={handleNext} className="btn-primary">
                  Suivant
                </button>
              ) : (
                <button type="submit" className="btn-primary">
                  Soumettre
                </button>
              )}
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function InputField({ label, name, value, onChange, error, type = "text", tooltip }: any) {
  return (
    <div className="relative group">
      <div className="flex justify-between mb-1">
        <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
          {label}
          {tooltip && (
            <span className="text-[10px] w-4 h-4 rounded-full bg-white/10 flex items-center justify-center cursor-help text-gray-400 group-hover:text-white transition-colors" title={tooltip}>?</span>
          )}
        </label>
      </div>
      <input
        type={type}
        step={type === 'number' ? 'any' : undefined}
        name={name}
        value={value}
        onChange={onChange}
        className={`w-full bg-[#12121a] border ${error ? 'border-red-500' : 'border-white/10'} rounded-lg px-4 py-3 text-white input-glow transition-all`}
        placeholder={`Entrer ${label.toLowerCase()}`}
      />
      {error && <span className="absolute -bottom-5 left-0 text-red-500 text-xs">{error}</span>}
    </div>
  );
}
