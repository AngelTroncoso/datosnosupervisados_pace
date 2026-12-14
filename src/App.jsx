import React, { useState } from 'react';
import Papa from 'papaparse';
import PaceNav from './components/PaceNav';
import PlanPhase from './components/PlanPhase';
import AnalyzePhase from './components/AnalyzePhase';
import ConstructPhase from './components/ConstructPhase';
import ExecutePhase from './components/ExecutePhase';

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
    setSelectedColumns(newColumns); // select all by default
  };

  const handleUseSampleData = () => {
    fetch('/sample-data.csv')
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
              if (key.toLowerCase() === 'id') return false;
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
      <header className="bg-black/90 border-b border-cyan-500/30 px-4 py-4 shadow-lg backdrop-blur-md">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-xl font-orbitron font-bold tracking-widest text-neon-cyan glow-cyan-sm">
              ◈ PACE DATA ANALYSIS
            </h1>
            <p className="text-cyan-400/60 text-xs mt-0.5 font-mono tracking-wider">
              UNSUPERVISED ANALYSIS · GOOGLE PACE METHODOLOGY
            </p>
          </div>
          {data.length > 0 && (
            <span className="border border-cyan-500/50 text-cyan-400 text-xs px-3 py-1 rounded-sm font-mono glow-cyan-sm">
              ▸ {data.length} RECORDS LOADED
            </span>
          )}
        </div>
      </header>

      {/* Phase navigation */}
      <PaceNav currentPhase={currentPhase} onPhaseChange={goToPhase} />

      {/* Phase content */}
      <main>
        {currentPhase === 'plan' && (
          <PlanPhase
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
            data={data}
            selectedColumns={selectedColumns}
            onAnalysisComplete={handleAnalysisComplete}
            onNext={() => setCurrentPhase('construct')}
          />
        )}

        {currentPhase === 'construct' && (
          <ConstructPhase
            data={data}
            selectedColumns={selectedColumns}
            analysisResults={analysisResults}
            onClusteringComplete={handleClusteringComplete}
            onNext={() => setCurrentPhase('execute')}
          />
        )}

        {currentPhase === 'execute' && (
          <ExecutePhase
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
