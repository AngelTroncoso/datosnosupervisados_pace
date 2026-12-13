import { jsPDF } from 'jspdf';

/**
 * Export analysis report as a PDF file.
 * @param {{ objective, columns, stats, outliers, correlations, clusters, centroids }} reportData
 */
export function exportToPDF(reportData) {
  // eslint-disable-next-line no-unused-vars
  const { objective, columns, stats, outliers, correlations: _corr, clusters, centroids } = reportData;
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  let y = 20;

  const addLine = (text, indent = 0, size = 12) => {
    doc.setFontSize(size);
    const lines = doc.splitTextToSize(text, pageWidth - 20 - indent);
    lines.forEach((line) => {
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
      doc.text(line, 10 + indent, y);
      y += size * 0.5 + 2;
    });
  };

  const addSection = (title) => {
    y += 4;
    doc.setFont(undefined, 'bold');
    addLine(title, 0, 14);
    doc.setFont(undefined, 'normal');
    y += 2;
  };

  // Title
  doc.setFont(undefined, 'bold');
  addLine('Reporte PACE - Análisis de Datos No Supervisados', 0, 16);
  doc.setFont(undefined, 'normal');
  addLine(`Fecha: ${new Date().toLocaleDateString('es-ES')}`, 0, 11);
  y += 4;

  // Plan
  addSection('PLAN');
  addLine(`Objetivo: ${objective || 'No especificado'}`, 4);

  // Analyze
  addSection('ANALYZE');
  if (stats && columns) {
    addLine('Estadísticas descriptivas:', 4);
    columns.forEach((col) => {
      const s = stats[col];
      if (s) {
        addLine(
          `${col}: media=${s.mean.toFixed(2)}, mediana=${s.median.toFixed(2)}, ` +
            `stdDev=${s.stdDev.toFixed(2)}, min=${s.min.toFixed(2)}, max=${s.max.toFixed(2)}`,
          8,
          10
        );
      }
    });
  }
  if (outliers && Object.keys(outliers).length > 0) {
    y += 2;
    addLine('Outliers detectados (IQR):', 4);
    Object.entries(outliers).forEach(([col, indices]) => {
      if (indices && indices.length > 0) {
        addLine(`${col}: filas ${indices.join(', ')}`, 8, 10);
      }
    });
  }

  // Construct
  addSection('CONSTRUCT');
  if (clusters && centroids) {
    const clusterCounts = {};
    clusters.forEach((c) => {
      clusterCounts[c] = (clusterCounts[c] || 0) + 1;
    });
    addLine(`Clusters encontrados: ${centroids.length}`, 4);
    centroids.forEach((centroid, i) => {
      const size = clusterCounts[i] || 0;
      const centroidStr = Object.entries(centroid)
        .map(([k, v]) => `${k}=${typeof v === 'number' ? v.toFixed(2) : v}`)
        .join(', ');
      addLine(`Cluster ${i + 1} (${size} puntos): ${centroidStr}`, 8, 10);
    });
  }

  // Execute
  addSection('EXECUTE - Recomendaciones');
  const recs = generateRecommendations(reportData);
  recs.forEach((rec) => addLine(`• ${rec}`, 4, 10));

  doc.save('reporte-pace.pdf');
}

/**
 * Export analysis report as a plain text string.
 * @param {{ objective, columns, stats, outliers, correlations, clusters, centroids }} reportData
 * @returns {string}
 */
export function exportToTXT(reportData) {
  // eslint-disable-next-line no-unused-vars
  const { objective, columns, stats, outliers, correlations: _corr, clusters, centroids } = reportData;
  const lines = [];

  lines.push('=== REPORTE PACE - ANÁLISIS DE DATOS NO SUPERVISADOS ===');
  lines.push(`Fecha: ${new Date().toLocaleDateString('es-ES')}`);
  lines.push('');

  lines.push('--- PLAN ---');
  lines.push(`Objetivo: ${objective || 'No especificado'}`);
  lines.push('');

  lines.push('--- ANALYZE ---');
  if (stats && columns) {
    lines.push('Estadísticas descriptivas:');
    columns.forEach((col) => {
      const s = stats[col];
      if (s) {
        lines.push(
          `  ${col}: media=${s.mean.toFixed(2)}, mediana=${s.median.toFixed(2)}, ` +
            `stdDev=${s.stdDev.toFixed(2)}, min=${s.min.toFixed(2)}, max=${s.max.toFixed(2)}`
        );
      }
    });
  }
  if (outliers) {
    lines.push('Outliers detectados (IQR):');
    Object.entries(outliers).forEach(([col, indices]) => {
      if (indices && indices.length > 0) {
        lines.push(`  ${col}: filas ${indices.join(', ')}`);
      }
    });
  }
  lines.push('');

  lines.push('--- CONSTRUCT ---');
  if (clusters && centroids) {
    const clusterCounts = {};
    clusters.forEach((c) => {
      clusterCounts[c] = (clusterCounts[c] || 0) + 1;
    });
    lines.push(`Clusters encontrados: ${centroids.length}`);
    centroids.forEach((centroid, i) => {
      const size = clusterCounts[i] || 0;
      const centroidStr = Object.entries(centroid)
        .map(([k, v]) => `${k}=${typeof v === 'number' ? v.toFixed(2) : v}`)
        .join(', ');
      lines.push(`  Cluster ${i + 1} (${size} puntos): ${centroidStr}`);
    });
  }
  lines.push('');

  lines.push('--- EXECUTE - RECOMENDACIONES ---');
  const recs = generateRecommendations(reportData);
  recs.forEach((rec) => lines.push(`• ${rec}`));

  return lines.join('\n');
}

function generateRecommendations({ clusters, centroids, columns, outliers }) {
  const recs = [];
  if (centroids && centroids.length > 0) {
    recs.push(
      `Se identificaron ${centroids.length} grupos distintos en los datos. Considere estrategias diferenciadas para cada segmento.`
    );
  }
  if (outliers) {
    const totalOutliers = Object.values(outliers).reduce(
      (sum, arr) => sum + (arr ? arr.length : 0),
      0
    );
    if (totalOutliers > 0) {
      recs.push(
        `Se detectaron ${totalOutliers} valores atípicos en total. Revise manualmente si corresponden a errores de datos o casos especiales.`
      );
    }
  }
  if (columns && columns.length > 1) {
    recs.push(
      `Evalúe las correlaciones entre variables para identificar relaciones redundantes o potenciales características derivadas.`
    );
  }
  recs.push(
    'Valide los resultados del clustering con expertos del dominio antes de tomar decisiones estratégicas.'
  );
  recs.push(
    'Considere recolectar más datos si algún cluster tiene menos de 10 observaciones para garantizar representatividad.'
  );
  return recs;
}
