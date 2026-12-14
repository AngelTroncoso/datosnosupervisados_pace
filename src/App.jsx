import React, { useState } from 'react';
import Papa from 'papaparse';
import PaceNav from './components/PaceNav';
import PlanPhase from './components/PlanPhase';
import AnalyzePhase from './components/AnalyzePhase';
import ConstructPhase from './components/ConstructPhase';
import ExecutePhase from './components/ExecutePhase';

const PHASE_ORDER = ['plan', 'analyze', 'construct', 'execute'];

function PhaseProgressBar({ currentPhase }) {
  const currentIndex = PHASE_ORDER.indexOf(currentPhase);
  const labels = ['P', 'A', 'C', 'E'];

  return (
    <div className="flex items-center gap-0 w-full max-w-xs">
      {labels.map((label, i) => {
        const isCompleted = i < currentIndex;
        const isActive = i === currentIndex;
        return (
          <React.Fragment key={label}>
            <div
              className={`flex-1 h-1 transition-all duration-500 ${
                isCompleted
                  ? 'bg-sky-400/60'
                  : isActive
                  ? 'bg-sky-500'
                  : 'bg-sky-900/40'
              } ${isActive ? 'shadow-[0_0_6px_#0EA5E9]' : ''}`}
            />
            <div
              className={`w-5 h-5 flex items-center justify-center rounded-sm text-xs font-mono font-bold transition-all duration-300 ${
                isCompleted
                  ? 'bg-sky-400/20 text-sky-400 border border-sky-400/50'
                  : isActive
                  ? 'bg-sky-500 text-white border border-sky-500 shadow-[0_0_8px_#0EA5E9]'
                  : 'bg-dark-card text-sky-900 border border-sky-900/30'
              }`}
            >
              {isCompleted ? '✓' : label}
            </div>
            {i < labels.length - 1 && (
              <div
                className={`flex-1 h-1 transition-all duration-500 ${
                  isCompleted
                    ? 'bg-sky-400/60'
                    : 'bg-sky-900/40'
                }`}
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

export default function App() {
  const [data, setData] = useState([]);
  const [columns, setColumns] = useState([]);
  const [selectedColumns, setSelectedColumns] = useState([]);
  const [objective, setObjective] = useState('');
  const [currentPhase, setCurrentPhase] = useState('plan');
  const [analysisResults, setAnalysisResults] = useState({});

  const handleDataLoaded = (newData, newColumns) => {
    setData(newData);
    setColumns(newColumns);
    setSelectedColumns(newColumns);
  };

  const handleUseSampleData = () => {
    fetch('/sample_clinical_data.csv')
      .then((res) => res.text())
      .then((text) => {
        Papa.parse(text, {
          header: true,
          dynamicTyping: true,
          skipEmptyLines: true,
          complete: (results) => {
            const parsed = results.data;
            const allKeys = parsed.length > 0 ? Object.keys(parsed[0]) : [];
            const numericCols = allKeys.filter((key) => {
              if (key.toLowerCase() === 'patient_id' || key.toLowerCase() === 'id') return false;
              if (key.toLowerCase() === 'gender' || key.toLowerCase() === 'diagnosis_group') return false;
              const sample = parsed.slice(0, 20);
              const numCount = sample.filter(
                (row) =>
                  row[key] !== null &&
                  row[key] !== undefined &&
                  !isNaN(Number(row[key]))
              ).length;
              return numCount >= sample.length * 0.8;
            });
            setData(parsed);
            setColumns(numericCols);
            setSelectedColumns(numericCols);
          },
        });
      })
      .catch((err) => console.error('Error cargando datos de ejemplo:', err));
  };

  const handleAnalysisComplete = (results) => {
    setAnalysisResults((prev) => ({ ...prev, ...results }));
  };

  const handleClusteringComplete = (results) => {
    setAnalysisResults((prev) => ({ ...prev, ...results }));
  };

  const handleReset = () => {
    setData([]);
    setColumns([]);
    setSelectedColumns([]);
    setObjective('');
    setCurrentPhase('plan');
    setAnalysisResults({});
  };

  const goToPhase = (phase) => setCurrentPhase(phase);

  return (
    <div className="min-h-screen bg-dark-bg">
      {/* Header */}
      <header className="border-b border-sky-500/30 shadow-lg backdrop-blur-md">
        <div className="relative" style={{ minHeight: '80px' }}>
          <img
            src="https://images.unsplash.com/photo-1579154204601-01588f351e67?w=1920&q=80"
            alt="Laboratorio clínico profesional"
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover rounded-none"
            style={{ zIndex: 0 }}
          />
          <div
            className="absolute inset-0"
            style={{
              background: 'linear-gradient(to right, rgba(10,15,30,0.92), rgba(2,132,199,0.75))',
              zIndex: 1,
            }}
          />
          <div className="relative" style={{ zIndex: 2 }}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
              <div className="flex items-center justify-between">
                {/* Logo */}
                <div className="flex items-center gap-3">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="w-7 h-7 text-sky-400"
                  >
                    <path d="M11 2h2v7h7v2h-7v7h-2v-7H4v-2h7V2z" />
                  </svg>
                  <div>
                    <h1 className="text-xl font-semibold font-inter tracking-widest text-sky-400 glow-cyan-sm">
                      ClinPACE
                    </h1>
                    <p className="text-sky-300/70 text-xs mt-0.5 font-mono tracking-wider">
                      Plataforma de Análisis Clínico
                    </p>
                  </div>
                </div>

                {/* Right side: status + progress */}
                <div className="flex items-center gap-6">
                  <PhaseProgressBar currentPhase={currentPhase} />
                  <div className="hidden sm:flex items-center gap-2">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-sky-400" />
                    </span>
                    <span className="text-sky-400 text-xs font-mono tracking-widest">SISTEMA ACTIVO</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Phase navigation */}
      <PaceNav currentPhase={currentPhase} onPhaseChange={goToPhase} />

      {/* Phase content */}
      <main>
        {currentPhase === 'plan' && (
          <PlanPhase
            key="plan"
            data={data}
            columns={columns}
            selectedColumns={selectedColumns}
            objective={objective}
            onColumnsChange={setSelectedColumns}
            onObjectiveChange={setObjective}
            onDataLoaded={handleDataLoaded}
            onUseSampleData={handleUseSampleData}
            onNext={() => setCurrentPhase('analyze')}
          />
        )}

        {currentPhase === 'analyze' && (
          <AnalyzePhase
            key="analyze"
            data={data}
            selectedColumns={selectedColumns}
            onAnalysisComplete={handleAnalysisComplete}
            onNext={() => setCurrentPhase('construct')}
          />
        )}

        {currentPhase === 'construct' && (
          <ConstructPhase
            key="construct"
            data={data}
            selectedColumns={selectedColumns}
            analysisResults={analysisResults}
            onClusteringComplete={handleClusteringComplete}
            onNext={() => setCurrentPhase('execute')}
          />
        )}

        {currentPhase === 'execute' && (
          <ExecutePhase
            key="execute"
            data={data}
            selectedColumns={selectedColumns}
            objective={objective}
            analysisResults={analysisResults}
            onReset={handleReset}
          />
        )}
      </main>
    </div>
  );
}
