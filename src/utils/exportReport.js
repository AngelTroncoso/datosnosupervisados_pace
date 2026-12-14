import { jsPDF } from 'jspdf';

/**
 * Draw a footer on the given page.
 * @param {jsPDF} doc
 * @param {number} pageNum
 */
function addPageFooter(doc, pageNum) {
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 10;
  // Thin gray line
  doc.setDrawColor(200, 200, 200);
  doc.setLineWidth(0.3);
  doc.line(margin, 283, pageWidth - margin, 283);
  // Left label
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(150, 150, 150);
  doc.text('ClinPACE \u2014 An\u00e1lisis Cl\u00ednico Automatizado', margin, 289);
  // Right page number
  doc.text(`P\u00e1gina ${pageNum}`, pageWidth - margin, 289, { align: 'right' });
}

/**
 * Export analysis report as a PDF file.
 * @param {{ objective, columns, stats, outliers, correlations, clusters, centroids, interpretations }} reportData
 */
export function exportToPDF(reportData) {
  const {
    columns,
    stats,
    outliers,
    clusters,
    centroids,
    interpretations = [],
  } = reportData;

  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 10;
  const contentWidth = pageWidth - margin * 2;
  let y = 20;
  let pageNum = 1;

  // ── helpers ──────────────────────────────────────────────────────────────

  const ensureSpace = (needed) => {
    if (y + needed > 278) {
      addPageFooter(doc, pageNum);
      doc.addPage();
      pageNum += 1;
      y = 20;
    }
  };

  const sectionHeading = (title) => {
    ensureSpace(14);
    y += 4;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(2, 132, 199);
    doc.text(title, margin, y);
    y += 7;
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(50, 50, 50);
  };

  // Draw a simple table row: array of { text, x, w, align }
  const drawRow = (cells, rowY, rowH, bgR, bgG, bgB) => {
    if (bgR !== null) {
      doc.setFillColor(bgR, bgG, bgB);
      doc.rect(margin, rowY, contentWidth, rowH, 'F');
    }
    cells.forEach(({ text, x, w, align, colorR, colorG, colorB, bold }) => {
      doc.setFont('helvetica', bold ? 'bold' : 'normal');
      doc.setTextColor(colorR ?? 50, colorG ?? 50, colorB ?? 50);
      const textX = align === 'right' ? x + w - 2 : x + 2;
      const lines = doc.splitTextToSize(String(text ?? ''), w - 4);
      doc.text(lines[0] ?? '', textX, rowY + rowH * 0.65, { align: align === 'right' ? 'right' : 'left' });
    });
  };

  // ── 1. PORTADA ────────────────────────────────────────────────────────────

  // Title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(28);
  doc.setTextColor(2, 132, 199);
  doc.text('\u271A ClinPACE', pageWidth / 2, 40, { align: 'center' });

  // Subtitle
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(13);
  doc.setTextColor(80, 80, 80);
  doc.text('Plataforma de An\u00e1lisis Cl\u00ednico \u2014 Informe de Resultados', pageWidth / 2, 52, { align: 'center' });

  // Date
  doc.setFontSize(10);
  doc.setTextColor(120, 120, 120);
  const dateStr = new Date().toLocaleString('es-CL');
  doc.text(dateStr, pageWidth / 2, 60, { align: 'center' });

  // Blue line
  doc.setDrawColor(2, 132, 199);
  doc.setLineWidth(0.8);
  doc.line(margin, 66, pageWidth - margin, 66);

  y = 76;

  // ── 2. RESUMEN EJECUTIVO ──────────────────────────────────────────────────

  sectionHeading('Resumen Ejecutivo');

  const totalOutliers = outliers
    ? Object.values(outliers).reduce((sum, arr) => sum + (arr ? arr.length : 0), 0)
    : 0;

  const summaryRows = [
    ['Total de pacientes', clusters ? clusters.length : 0],
    ['Variables cl\u00ednicas', columns ? columns.length : 0],
    ['Clusters identificados', centroids ? centroids.length : 0],
    ['K \u00f3ptimo utilizado', centroids ? centroids.length : 0],
    ['Valores at\u00edpicos', totalOutliers],
  ];

  const col1W = contentWidth * 0.6;
  const col2W = contentWidth * 0.4;
  const rowH = 8;

  ensureSpace(rowH * (summaryRows.length + 1));

  // Header
  drawRow(
    [
      { text: 'M\u00e9trica', x: margin, w: col1W, bold: true, colorR: 255, colorG: 255, colorB: 255 },
      { text: 'Valor', x: margin + col1W, w: col2W, bold: true, colorR: 255, colorG: 255, colorB: 255 },
    ],
    y, rowH, 2, 132, 199
  );
  y += rowH;

  summaryRows.forEach(([label, value], idx) => {
    ensureSpace(rowH);
    const even = idx % 2 === 0;
    drawRow(
      [
        { text: label, x: margin, w: col1W },
        { text: String(value), x: margin + col1W, w: col2W },
      ],
      y, rowH, even ? 240 : 255, even ? 249 : 255, even ? 255 : 255
    );
    y += rowH;
  });

  y += 6;

  // ── 3. ESTADÍSTICA DESCRIPTIVA ────────────────────────────────────────────

  sectionHeading('Estad\u00edstica Descriptiva');

  const statCols = ['Variable', 'Media', 'Mediana', 'Desv. Std', 'M\u00edn', 'M\u00e1x'];
  const statColWs = [
    contentWidth * 0.28,
    contentWidth * 0.14,
    contentWidth * 0.14,
    contentWidth * 0.16,
    contentWidth * 0.14,
    contentWidth * 0.14,
  ];

  const statXs = statColWs.reduce((acc, w, i) => {
    acc.push(i === 0 ? margin : acc[i - 1] + statColWs[i - 1]);
    return acc;
  }, []);

  ensureSpace(rowH * 2);

  // Header
  drawRow(
    statCols.map((label, i) => ({
      text: label,
      x: statXs[i],
      w: statColWs[i],
      bold: true,
      colorR: 255,
      colorG: 255,
      colorB: 255,
    })),
    y, rowH, 2, 132, 199
  );
  y += rowH;

  if (columns && stats) {
    columns.forEach((col, idx) => {
      ensureSpace(rowH);
      const s = stats[col] || {};
      const even = idx % 2 === 0;
      drawRow(
        [
          { text: col, x: statXs[0], w: statColWs[0] },
          { text: s.mean != null ? s.mean.toFixed(2) : '-', x: statXs[1], w: statColWs[1] },
          { text: s.median != null ? s.median.toFixed(2) : '-', x: statXs[2], w: statColWs[2] },
          { text: s.stdDev != null ? s.stdDev.toFixed(2) : '-', x: statXs[3], w: statColWs[3] },
          { text: s.min != null ? s.min.toFixed(2) : '-', x: statXs[4], w: statColWs[4] },
          { text: s.max != null ? s.max.toFixed(2) : '-', x: statXs[5], w: statColWs[5] },
        ],
        y, rowH, even ? 240 : 255, even ? 249 : 255, even ? 255 : 255
      );
      y += rowH;
    });
  }

  y += 6;

  // ── 4. VALORES ATÍPICOS ───────────────────────────────────────────────────

  sectionHeading('Valores At\u00edpicos');

  if (outliers && Object.keys(outliers).length > 0) {
    let hasAny = false;
    Object.entries(outliers).forEach(([col, indices]) => {
      if (!indices || indices.length === 0) return;
      hasAny = true;
      ensureSpace(10);
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(50, 50, 50);
      doc.text(`${col}  (${indices.length} valores at\u00edpicos)`, margin, y);
      y += 5;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(90, 90, 90);
      const display = indices.length > 15 ? [...indices.slice(0, 15), '...'] : indices;
      const rowsText = doc.splitTextToSize(`filas: ${display.join(', ')}`, contentWidth - 4);
      rowsText.forEach((line) => {
        ensureSpace(6);
        doc.text(line, margin + 2, y);
        y += 5;
      });
    });
    if (!hasAny) {
      ensureSpace(8);
      doc.setFontSize(10);
      doc.setTextColor(90, 90, 90);
      doc.text('No se detectaron valores at\u00edpicos.', margin, y);
      y += 7;
    }
  } else {
    ensureSpace(8);
    doc.setFontSize(10);
    doc.setTextColor(90, 90, 90);
    doc.text('No se detectaron valores at\u00edpicos.', margin, y);
    y += 7;
  }

  y += 4;

  // ── 5. INTERPRETACIÓN CLÍNICA DE CLUSTERS ────────────────────────────────

  if (interpretations && interpretations.length > 0) {
    sectionHeading('Interpretaci\u00f3n Cl\u00ednica de Clusters');

    const varCols = ['Variable', 'Media Cluster', 'Media Global', 'Nivel'];
    const varColWs = [
      contentWidth * 0.34,
      contentWidth * 0.22,
      contentWidth * 0.22,
      contentWidth * 0.22,
    ];
    const varXs = varColWs.reduce((acc, w, i) => {
      acc.push(i === 0 ? margin : acc[i - 1] + varColWs[i - 1]);
      return acc;
    }, []);

    const riskColor = (level) => {
      if (level === 'ALTO') return [239, 68, 68];
      if (level === 'MEDIO') return [245, 158, 11];
      return [16, 185, 129];
    };

    const levelColor = (level) => {
      if (level === 'ALTO') return [239, 68, 68];
      if (level === 'BAJO') return [2, 132, 199];
      return [100, 100, 100];
    };

    interpretations.forEach((interp) => {
      ensureSpace(30);

      // Cluster subtitle
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      const [rR, rG, rB] = riskColor(interp.riskLevel);
      doc.setTextColor(rR, rG, rB);
      doc.text(
        `Cluster ${interp.clusterId + 1} \u2014 ${interp.size} pacientes \u2014 Riesgo: ${interp.riskLevel}`,
        margin,
        y
      );
      y += 6;

      // Label
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(80, 80, 80);
      const labelLines = doc.splitTextToSize(interp.label || '', contentWidth);
      labelLines.forEach((line) => {
        ensureSpace(6);
        doc.text(line, margin, y);
        y += 5;
      });
      y += 2;

      // Variables mini-table header
      ensureSpace(rowH * 2);
      drawRow(
        varCols.map((label, i) => ({
          text: label,
          x: varXs[i],
          w: varColWs[i],
          bold: true,
          colorR: 255,
          colorG: 255,
          colorB: 255,
        })),
        y, rowH, 2, 132, 199
      );
      y += rowH;

      (interp.variables || []).forEach((v, idx) => {
        ensureSpace(rowH);
        const even = idx % 2 === 0;
        const [lR, lG, lB] = levelColor(v.level);
        drawRow(
          [
            { text: v.name, x: varXs[0], w: varColWs[0] },
            { text: v.clusterMean != null ? Number(v.clusterMean).toFixed(2) : '-', x: varXs[1], w: varColWs[1] },
            { text: v.globalMean != null ? Number(v.globalMean).toFixed(2) : '-', x: varXs[2], w: varColWs[2] },
            { text: v.level || '-', x: varXs[3], w: varColWs[3], colorR: lR, colorG: lG, colorB: lB, bold: true },
          ],
          y, rowH, even ? 240 : 255, even ? 249 : 255, even ? 255 : 255
        );
        y += rowH;
      });

      y += 6;
    });
  }

  // ── 6. CONCLUSIÓN ─────────────────────────────────────────────────────────

  sectionHeading('Conclusi\u00f3n');

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(50, 50, 50);

  if (interpretations && interpretations.length > 0) {
    const total = interpretations.length;
    const alto = interpretations.filter((i) => i.riskLevel === 'ALTO').length;
    const medio = interpretations.filter((i) => i.riskLevel === 'MEDIO').length;
    const normal = interpretations.filter((i) => i.riskLevel === 'NORMAL').length;

    let conclusionText;
    if (alto === 0 && medio === 0) {
      conclusionText = 'Todos los grupos se encuentran dentro de rangos cl\u00ednicos normales.';
    } else {
      conclusionText =
        `El an\u00e1lisis identific\u00f3 ${total} grupos cl\u00ednicos. ${alto} grupos presentan perfil de riesgo alto, ` +
        `${medio} perfil intermedio y ${normal} dentro de rangos normales. ` +
        `Se recomienda revisi\u00f3n prioritaria de los pacientes en clusters de riesgo alto.`;
    }

    const conclusionLines = doc.splitTextToSize(conclusionText, contentWidth);
    conclusionLines.forEach((line) => {
      ensureSpace(6);
      doc.text(line, margin, y);
      y += 5;
    });
  } else {
    const clusterCount = centroids ? centroids.length : 0;
    const fallback = `El an\u00e1lisis identific\u00f3 ${clusterCount} grupos en los datos. No se dispone de interpretaciones cl\u00ednicas detalladas.`;
    const fbLines = doc.splitTextToSize(fallback, contentWidth);
    fbLines.forEach((line) => {
      ensureSpace(6);
      doc.text(line, margin, y);
      y += 5;
    });
  }

  y += 4;

  const disclaimer =
    'Este informe fue generado autom\u00e1ticamente por ClinPACE. Los hallazgos deben ser validados por un profesional de la salud antes de tomar decisiones cl\u00ednicas.';
  doc.setTextColor(100, 100, 100);
  const dLines = doc.splitTextToSize(disclaimer, contentWidth);
  dLines.forEach((line) => {
    ensureSpace(6);
    doc.text(line, margin, y);
    y += 5;
  });

  // ── Footer on last page ───────────────────────────────────────────────────
  addPageFooter(doc, pageNum);

  doc.save('reporte-clinpace.pdf');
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
