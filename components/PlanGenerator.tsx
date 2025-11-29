import React, { useState } from 'react';
import { generatePlan } from '../services/geminiService';
import { FileText, Loader2, Sparkles, BookOpen } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { AgeGroup, PlanType } from '../types';

export const PlanGenerator: React.FC = () => {
  const [planType, setPlanType] = useState<PlanType>(PlanType.INDIVIDUAL_PRIMARY);
  const [ageGroup, setAgeGroup] = useState<AgeGroup>(AgeGroup.PRIMARY);
  const [context, setContext] = useState('');
  const [generatedPlan, setGeneratedPlan] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    setIsGenerating(true);
    let prompt = "";

    if (planType === PlanType.INDIVIDUAL_PRIMARY) {
      prompt = `Genera un **Plan de Trabajo Individual** detallado para un estudiante de primaria.
      Contexto específico del estudiante: ${context || "Estudiante promedio con necesidad de fortalecimiento general."}.
      
      El plan debe incluir:
      1. Diagnóstico breve (considerando inteligencias múltiples).
      2. Objetivos de Aprendizaje.
      3. Estrategias Pedagógicas (basadas en DUA).
      4. Adaptaciones Curriculares (considerando Ley 2216 de 2022 si aplica).
      5. Actividades específicas.
      6. Evaluación.`;
    } else {
      prompt = `Genera un **Plan de Trabajo Lúdico Psicopedagógico** para fortalecer competencias blandas.
      Grupo de edad: ${ageGroup}.
      Enfoque: ${context || "Fortalecimiento general de habilidades blandas."}.
      
      El plan debe basarse en la metodología de juego y contener:
      1. Competencia Blanda a trabajar (Empatía, Escucha, Emociones).
      2. Justificación teórica breve.
      3. Secuencia Didáctica:
         - Inicio (Actividad rompehielo/motivación).
         - Desarrollo (Juego central).
         - Cierre (Reflexión).
      4. Materiales necesarios.
      5. Indicadores de logro.`;
    }

    try {
      const plan = await generatePlan(prompt);
      setGeneratedPlan(plan);
    } catch (e) {
      setGeneratedPlan("Hubo un error generando el plan. Por favor intenta de nuevo.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex flex-col h-full overflow-hidden bg-white rounded-xl shadow-sm border border-slate-200">
      <div className="p-6 border-b border-slate-100 bg-slate-50">
        <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
          <Sparkles className="text-purple-600" size={20} />
          Generador de Planes Educativos
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Crea estrategias personalizadas basadas en documentos técnicos y leyes vigentes.
        </p>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Tipo de Plan</label>
              <select 
                value={planType}
                onChange={(e) => setPlanType(e.target.value as PlanType)}
                className="w-full rounded-lg border-slate-300 border p-2.5 text-sm focus:ring-2 focus:ring-purple-500 outline-none"
              >
                <option value={PlanType.INDIVIDUAL_PRIMARY}>Plan Individual (Primaria)</option>
                <option value={PlanType.PLAYFUL_SOFT_SKILLS}>Plan Lúdico (Competencias Blandas)</option>
              </select>
            </div>

            {planType === PlanType.PLAYFUL_SOFT_SKILLS && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Rango de Edad</label>
                <select
                  value={ageGroup}
                  onChange={(e) => setAgeGroup(e.target.value as AgeGroup)}
                  className="w-full rounded-lg border-slate-300 border p-2.5 text-sm focus:ring-2 focus:ring-purple-500 outline-none"
                >
                  <option value={AgeGroup.AGE_5_6}>5 a 6 años (Primera Infancia)</option>
                  <option value={AgeGroup.AGE_7_8}>7 a 8 años</option>
                  <option value={AgeGroup.AGE_9_10}>9 a 10 años</option>
                </select>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Contexto / Necesidades Específicas</label>
              <textarea
                value={context}
                onChange={(e) => setContext(e.target.value)}
                placeholder="Ej: Estudiante con dificultad en lectura, o Grupo con problemas de resolución de conflictos..."
                className="w-full rounded-lg border-slate-300 border p-2.5 text-sm h-32 resize-none focus:ring-2 focus:ring-purple-500 outline-none"
              />
            </div>

            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
            >
              {isGenerating ? <Loader2 className="animate-spin" size={18} /> : <FileText size={18} />}
              Generar Plan
            </button>
          </div>

          <div className="bg-slate-50 rounded-xl border border-slate-200 p-6 min-h-[400px] overflow-y-auto">
            {generatedPlan ? (
              <div className="prose prose-sm prose-purple max-w-none">
                <ReactMarkdown>{generatedPlan}</ReactMarkdown>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-400">
                <BookOpen size={48} className="mb-4 opacity-50" />
                <p className="text-center">Configura las opciones y genera tu plan.<br/>El resultado aparecerá aquí.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
