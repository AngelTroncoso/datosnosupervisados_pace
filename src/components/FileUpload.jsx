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
      setError(`Error al procesar el archivo: ${err.message}`);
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
        className={`border-2 border-dashed rounded-xl p-8 text-center transition-all duration-200 ${
          isDragging
            ? 'border-blue-500 bg-blue-50 scale-105'
            : 'border-gray-300 bg-gray-50 hover:border-blue-400 hover:bg-blue-50'
        }`}
      >
        <div className="text-4xl mb-3">📂</div>
        <p className="text-gray-600 mb-2 font-medium">
          Arrastra tu archivo aquí o
        </p>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="bg-blue-600 text-white px-5 py-2 rounded-lg font-semibold hover:bg-blue-700 transition-colors duration-200 disabled:opacity-50"
          disabled={loading}
        >
          {loading ? 'Procesando...' : 'Seleccionar archivo'}
        </button>
        <p className="text-xs text-gray-400 mt-3">Formatos soportados: .csv, .xlsx, .xls</p>
        <input
          ref={inputRef}
          type="file"
          accept=".csv,.xlsx,.xls"
          className="hidden"
          onChange={handleInputChange}
        />
      </div>

      {error && (
        <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
          {error}
        </div>
      )}

      {fileName && !error && (
        <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2">
          <span className="text-green-600 text-lg">✅</span>
          <div>
            <p className="text-green-700 font-semibold text-sm">{fileName}</p>
            <p className="text-green-600 text-xs">{rowCount} filas cargadas correctamente</p>
          </div>
        </div>
      )}
    </div>
  );
}
