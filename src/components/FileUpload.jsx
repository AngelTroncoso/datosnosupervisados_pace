import React, { useState, useRef } from 'react';
import { parseFile } from '../utils/parseFile';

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
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={`border-2 border-dashed rounded-sm p-8 text-center transition-all duration-200 ${
          isDragging
            ? 'border-neon-cyan bg-cyan-500/10 scale-105 glow-cyan'
            : 'border-cyan-500 bg-dark-card hover:border-neon-cyan hover:bg-cyan-500/5 animate-pulse-cyan'
        }`}
      >
        <div className="text-4xl mb-3 text-neon-cyan">◈</div>
        <p className="text-cyan-300 mb-2 font-mono tracking-wider text-sm">
          DRAG FILE HERE OR
        </p>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="bg-gradient-to-r from-cyan-500 to-electric-blue text-black px-5 py-2 rounded-sm font-mono font-semibold text-sm hover:shadow-[0_0_15px_#00FFFF] transition-all duration-200 disabled:opacity-50 tracking-widest"
          disabled={loading}
        >
          {loading ? '[ PROCESSING... ]' : '[ SELECT FILE ]'}
        </button>
        <p className="text-xs text-cyan-700 mt-3 font-mono tracking-wider">SUPPORTED: .CSV · .XLSX · .XLS</p>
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
        <div className="mt-3 p-3 border border-neon-green/40 rounded-sm flex items-center gap-2 bg-neon-green/5">
          <span className="text-neon-green text-lg">◆</span>
          <div>
            <p className="text-neon-green font-mono font-semibold text-sm">{fileName}</p>
            <p className="text-neon-green/70 text-xs font-mono">{rowCount} ROWS LOADED SUCCESSFULLY</p>
          </div>
        </div>
      )}
    </div>
  );
}
