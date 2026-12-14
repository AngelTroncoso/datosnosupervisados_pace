import React, { useState, useRef } from 'react';
import { parseFile } from '../utils/parseFile';

function UploadIcon({ className }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
      className={className}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
    </svg>
  );
}

function CheckmarkIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={2}
      stroke="currentColor"
      className="w-6 h-6"
      style={{ animation: 'checkPop 0.4s cubic-bezier(0.68,-0.55,0.27,1.55) forwards' }}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

function estimateSize(rowCount) {
  if (rowCount < 1000) return `~${rowCount} filas`;
  if (rowCount < 1000000) return `~${(rowCount / 1000).toFixed(1)}K filas`;
  return `~${(rowCount / 1000000).toFixed(2)}M filas`;
}

export default function FileUpload({ onDataLoaded }) {
  const [isDragging, setIsDragging] = useState(false);
  const [fileName, setFileName] = useState('');
  const [rowCount, setRowCount] = useState(0);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);

  const handleFile = async (file) => {
    if (!file) return;
    setError('');
    setLoading(true);
    try {
      const { data, columns } = await parseFile(file);
      setFileName(file.name);
      setRowCount(data.length);
      onDataLoaded(data, columns);
    } catch (err) {
      setError(`ERROR: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    handleFile(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleInputChange = (e) => {
    handleFile(e.target.files[0]);
  };

  return (
    <div className="w-full">
      {/* Decorative microscope image */}
      <img
        src="https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=400&q=80"
        alt="Microscopio de laboratorio clínico"
        loading="lazy"
        className="w-32 h-24 object-cover rounded-lg mx-auto mb-4 opacity-80"
      />

      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={`border-2 border-dashed rounded-sm p-12 min-h-48 text-center transition-all duration-200 grid-pattern ${
          isDragging
            ? 'border-sky-400 bg-sky-500/10 scale-105 glow-cyan'
            : 'border-sky-500 bg-dark-card hover:border-sky-400 hover:bg-sky-500/5 animate-pulse-cyan'
        }`}
      >
        {/* Upload icon with bounce on hover */}
        <div className="flex justify-center mb-4 upload-icon-hover cursor-pointer" onClick={() => inputRef.current?.click()}>
          <UploadIcon className="w-10 h-10 text-sky-400" />
        </div>

        <p className="text-sky-300 mb-4 font-mono tracking-wider text-sm">
          ARRASTRE ARCHIVO AQUÍ O
        </p>

        {/* Loading skeleton progress */}
        {loading ? (
          <div className="mx-auto max-w-xs">
            <div className="skeleton h-10 w-full mb-2" />
            <p className="text-xs text-sky-600 font-mono tracking-wider">PROCESANDO...</p>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="btn-primary mx-auto"
            disabled={loading}
          >
            [ SELECCIONAR ARCHIVO ]
          </button>
        )}

        <p className="text-xs text-sky-700 mt-4 font-mono tracking-wider">FORMATOS: .CSV · .XLSX · .XLS</p>
        <input
          ref={inputRef}
          type="file"
          accept=".csv,.xlsx,.xls"
          className="hidden"
          onChange={handleInputChange}
        />
      </div>

      {error && (
        <div className="mt-3 p-3 border border-red-500/50 rounded-sm text-red-400 text-sm font-mono bg-red-500/10">
          {error}
        </div>
      )}

      {fileName && !error && (
        <div className="mt-3 p-3 border border-sky-500/40 rounded-sm flex items-center gap-3 bg-sky-500/5">
          <span className="text-sky-400">
            <CheckmarkIcon />
          </span>
          <div>
            <p className="text-sky-400 font-mono font-semibold text-sm">{fileName}</p>
            <p className="text-sky-400/70 text-xs font-mono">
              {estimateSize(rowCount)} CARGADO CORRECTAMENTE
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
