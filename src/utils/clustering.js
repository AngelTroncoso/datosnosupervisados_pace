/**
 * Run K-Means clustering on the given data and columns.
 * Data is min-max normalized before clustering.
 * @param {object[]} data
 * @param {string[]} columns
 * @param {number} k
 * @returns {{ clusters: number[], centroids: object[] }}
 */
export function runKMeans(data, columns, k) {
  // Build numeric matrix
  const matrix = data.map((row) =>
    columns.map((col) => Number(row[col]))
  );

  // Min-max normalization
  const mins = columns.map((_, j) => Math.min(...matrix.map((r) => r[j])));
  const maxs = columns.map((_, j) => Math.max(...matrix.map((r) => r[j])));

  const normalized = matrix.map((row) =>
    row.map((v, j) => {
      const range = maxs[j] - mins[j];
      return range === 0 ? 0 : (v - mins[j]) / range;
    })
  );

  const n = normalized.length;
  const dims = columns.length;

  // Initialize centroids using K-Means++ for stable, reproducible-quality results.
  // Uses a seeded LCG so the sequence is deterministic across re-renders for the
  // same (data, columns, k) combination.
  const seed = n * 1000 + k * 100 + dims;
  let centroids = kmeansppInit(normalized, k, seed);
  let clusters = new Array(n).fill(0);

  let changed = true;
  let iterations = 0;

  while (changed && iterations < 100) {
    changed = false;
    iterations++;

    const currentCentroids = centroids;
    const currentClusters = clusters;

    // Assign each point to nearest centroid
    const newClusters = normalized.map((point) => {
      let minDist = Infinity;
      let best = 0;
      currentCentroids.forEach((c, ci) => {
        const dist = euclidean(point, c);
        if (dist < minDist) {
          minDist = dist;
          best = ci;
        }
      });
      return best;
    });

    if (newClusters.some((c, i) => c !== currentClusters[i])) {
      changed = true;
      clusters = newClusters;
    }

    // Recompute centroids
    const sums = Array.from({ length: k }, () => new Array(dims).fill(0));
    const counts = new Array(k).fill(0);

    const assignedClusters = clusters;
    assignedClusters.forEach((c, i) => {
      counts[c]++;
      normalized[i].forEach((v, j) => {
        sums[c][j] += v;
      });
    });

    const prevCentroids = centroids;
    centroids = sums.map((sum, ci) =>
      counts[ci] === 0
        ? prevCentroids[ci]
        : sum.map((s) => s / counts[ci])
    );
  }

  // Denormalize centroids back to original scale
  const denormCentroids = centroids.map((c) => {
    const obj = {};
    columns.forEach((col, j) => {
      obj[col] = c[j] * (maxs[j] - mins[j]) + mins[j];
    });
    return obj;
  });

  return { clusters, centroids: denormCentroids };
}

function euclidean(a, b) {
  return Math.sqrt(a.reduce((sum, v, i) => sum + (v - b[i]) ** 2, 0));
}

/**
 * Seeded LCG (Lehmer/Park-Miller) returning a float in [0, 1).
 * Returns a next-state function: each call advances and returns a value.
 */
function makeLCG(seed) {
  let state = (seed >>> 0) || 1;
  return function () {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

/**
 * K-Means++ initialization for stable centroid selection.
 * Uses a seeded RNG so results are deterministic for the same inputs.
 */
function kmeansppInit(normalized, k, seed) {
  const rng = makeLCG(seed);
  const n = normalized.length;
  const centroids = [];

  // Pick first centroid uniformly at random
  const firstIdx = Math.floor(rng() * n);
  centroids.push([...normalized[firstIdx]]);

  for (let c = 1; c < k; c++) {
    // Compute squared distances to nearest existing centroid
    const dists = normalized.map((point) => {
      const minDist = centroids.reduce((best, centroid) => {
        const d = euclidean(point, centroid);
        return d < best ? d : best;
      }, Infinity);
      return minDist * minDist;
    });

    const total = dists.reduce((s, d) => s + d, 0);
    let threshold = rng() * total;

    let chosen = n - 1;
    for (let i = 0; i < n; i++) {
      threshold -= dists[i];
      if (threshold <= 0) {
        chosen = i;
        break;
      }
    }
    centroids.push([...normalized[chosen]]);
  }

  return centroids;
}

/**
 * Z-score (standard) scaling of numeric columns.
 * Returns a matrix (array of arrays) in the same row order as data.
 * Columns with std === 0 are left as zeros.
 * @param {object[]} data
 * @param {string[]} columns
 * @returns {number[][]}
 */
function standardScale(data, columns) {
  const matrix = data.map((row) => columns.map((col) => Number(row[col])));
  const n = matrix.length;

  const means = columns.map((_, j) => matrix.reduce((s, r) => s + r[j], 0) / n);
  const stds = columns.map((_, j) => {
    const variance = matrix.reduce((s, r) => s + (r[j] - means[j]) ** 2, 0) / n;
    return Math.sqrt(variance);
  });

  return matrix.map((row) =>
    row.map((v, j) => (stds[j] === 0 ? 0 : (v - means[j]) / stds[j]))
  );
}

/**
 * Run K-Means on a pre-scaled numeric matrix (array of arrays).
 * @param {number[][]} scaled
 * @param {number} k
 * @returns {{ clusters: number[], centroids: number[][] }}
 */
function runKMeansOnMatrix(scaled, k) {
  const n = scaled.length;
  const dims = scaled[0].length;
  const seed = n * 1000 + k * 100 + dims;
  let centroids = kmeansppInit(scaled, k, seed);
  let clusters = new Array(n).fill(0);
  let changed = true;
  let iterations = 0;

  while (changed && iterations < 100) {
    changed = false;
    iterations++;

    // Assign step — capture current centroids in a local const to avoid loop-func lint
    const currentCentroids = centroids;
    const newClusters = scaled.map((point) => {
      let minDist = Infinity;
      let best = 0;
      for (let ci = 0; ci < currentCentroids.length; ci++) {
        const dist = euclidean(point, currentCentroids[ci]);
        if (dist < minDist) { minDist = dist; best = ci; }
      }
      return best;
    });

    const prevClusters = clusters;
    if (newClusters.some((c, i) => c !== prevClusters[i])) {
      changed = true;
      clusters = newClusters;
    }

    // Recompute centroids
    const sums = Array.from({ length: k }, () => new Array(dims).fill(0));
    const counts = new Array(k).fill(0);
    const assignedClusters = clusters;
    for (let i = 0; i < n; i++) {
      const c = assignedClusters[i];
      counts[c]++;
      for (let j = 0; j < dims; j++) {
        sums[c][j] += scaled[i][j];
      }
    }
    const prevCentroids = centroids;
    centroids = sums.map((sum, ci) =>
      counts[ci] === 0 ? prevCentroids[ci] : sum.map((s) => s / counts[ci])
    );
  }

  return { clusters, centroids };
}

/**
 * Compute inertia (WCSS) for k values from kMin to kMax using z-score scaling.
 * @param {object[]} data
 * @param {string[]} columns
 * @param {number} kMin
 * @param {number} kMax
 * @returns {{ k: number, inertia: number }[]}
 */
export function computeElbow(data, columns, kMin = 2, kMax = 8) {
  const scaled = standardScale(data, columns);
  const results = [];
  for (let k = kMin; k <= kMax; k++) {
    const { clusters, centroids } = runKMeansOnMatrix(scaled, k);
    const inertia = scaled.reduce((sum, point, i) => {
      const c = centroids[clusters[i]];
      return sum + point.reduce((s, v, j) => s + (v - c[j]) ** 2, 0);
    }, 0);
    results.push({ k, inertia });
  }
  return results;
}

/**
 * Generate automatic clinical interpretations for each cluster.
 * @param {object[]} data
 * @param {string[]} columns
 * @param {number[]} clusterAssignments
 * @returns {Array<{ clusterId: number, size: number, means: object, levels: object, findings: string[], label: string, riskLevel: string }>}
 */
export function interpretClusters(data, columns, clusterAssignments) {
  if (!data || !columns || !clusterAssignments || data.length === 0 || columns.length === 0) return [];

  const k = Math.max(...clusterAssignments) + 1;

  // Global means per column
  const globalMeans = {};
  columns.forEach((col) => {
    const vals = data.map((row) => Number(row[col])).filter((v) => !isNaN(v));
    globalMeans[col] = vals.length > 0 ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
  });

  return Array.from({ length: k }, (_, ci) => {
    const rows = data.filter((_, i) => clusterAssignments[i] === ci);
    const size = rows.length;

    // Cluster means
    const means = {};
    columns.forEach((col) => {
      const vals = rows.map((r) => Number(r[col])).filter((v) => !isNaN(v));
      means[col] = vals.length > 0 ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
    });

    // Classify levels
    const levels = {};
    columns.forEach((col) => {
      const gm = globalMeans[col];
      const cm = means[col];
      if (gm === 0) {
        levels[col] = 'NORMAL';
      } else if (cm > gm * 1.15) {
        levels[col] = 'ALTO';
      } else if (cm < gm * 0.85) {
        levels[col] = 'BAJO';
      } else {
        levels[col] = 'NORMAL';
      }
    });

    // Clinical rules (case-insensitive partial match)
    const findings = [];
    columns.forEach((col) => {
      const c = col.toLowerCase();
      const level = levels[col];

      if ((c.includes('hemoglobin') || c.includes('hemoglobina')) && level === 'BAJO') {
        findings.push('Posible anemia');
      } else if ((c.includes('hemoglobin') || c.includes('hemoglobina')) && level === 'ALTO') {
        findings.push('Policitemia o hemoconcentración');
      } else if ((c.includes('glucose') || c.includes('glucosa')) && level === 'ALTO') {
        findings.push('Hiperglucemia — riesgo diabético');
      } else if ((c.includes('glucose') || c.includes('glucosa')) && level === 'BAJO') {
        findings.push('Hipoglucemia');
      } else if ((c.includes('creatinine') || c.includes('creatinina')) && level === 'ALTO') {
        findings.push('Función renal comprometida');
      } else if ((c.includes('white_blood_cells') || c.includes('leucocitos')) && level === 'ALTO') {
        findings.push('Leucocitosis — posible proceso infeccioso');
      } else if ((c.includes('white_blood_cells') || c.includes('leucocitos')) && level === 'BAJO') {
        findings.push('Leucopenia — riesgo inmunológico');
      } else if ((c.includes('platelets') || c.includes('plaquetas')) && level === 'BAJO') {
        findings.push('Trombocitopenia — riesgo hemorrágico');
      } else if ((c.includes('platelets') || c.includes('plaquetas')) && level === 'ALTO') {
        findings.push('Trombocitosis');
      } else if ((c.includes('cholesterol') || c.includes('colesterol')) && level === 'ALTO') {
        findings.push('Hipercolesterolemia — riesgo cardiovascular');
      } else if ((c.includes('hematocrit') || c.includes('hematocrito')) && level === 'BAJO') {
        findings.push('Hematocrito reducido');
      }
    });

    // Build label
    let label;
    if (findings.length === 0) {
      label = 'Perfil dentro de rangos normales';
    } else if (findings.length === 1) {
      label = findings[0];
    } else {
      label = 'Perfil mixto: ' + findings.join(' · ');
    }

    // Risk level
    let riskLevel;
    if (findings.length >= 2) {
      riskLevel = 'ALTO';
    } else if (findings.length === 1) {
      riskLevel = 'MEDIO';
    } else {
      riskLevel = 'NORMAL';
    }

    // Build a variables array for PDF rendering (Section 5)
    const variables = columns.map((col) => ({
      name: col,
      clusterMean: means[col],
      globalMean: globalMeans[col],
      level: levels[col],
    }));

    return { clusterId: ci, size, means, levels, findings, label, riskLevel, variables };
  });
}

/**
 * Compute average silhouette coefficient for k values from kMin to kMax using z-score scaling.
 * @param {object[]} data
 * @param {string[]} columns
 * @param {number} kMin
 * @param {number} kMax
 * @returns {{ k: number, score: number }[]}
 */
export function computeSilhouette(data, columns, kMin = 2, kMax = 8) {
  const scaled = standardScale(data, columns);
  const n = scaled.length;
  const results = [];

  for (let k = kMin; k <= kMax; k++) {
    const { clusters } = runKMeansOnMatrix(scaled, k);

    // Group point indices by cluster
    const clusterGroups = Array.from({ length: k }, () => []);
    clusters.forEach((c, i) => clusterGroups[c].push(i));

    let totalS = 0;
    for (let i = 0; i < n; i++) {
      const ci = clusters[i];
      const inGroup = clusterGroups[ci];

      if (inGroup.length <= 1) {
        // s(i) = 0 for singleton clusters
        continue;
      }

      // a(i): mean distance to other points in same cluster
      const a = inGroup.reduce((sum, j) => j === i ? sum : sum + euclidean(scaled[i], scaled[j]), 0) / (inGroup.length - 1);

      // b(i): mean distance to nearest other cluster
      let b = Infinity;
      for (let c = 0; c < k; c++) {
        if (c === ci) continue;
        const otherGroup = clusterGroups[c];
        if (otherGroup.length === 0) continue;
        const meanDist = otherGroup.reduce((sum, j) => sum + euclidean(scaled[i], scaled[j]), 0) / otherGroup.length;
        if (meanDist < b) b = meanDist;
      }

      const s = (b - a) / Math.max(a, b);
      totalS += s;
    }

    results.push({ k, score: totalS / n });
  }

  return results;
}
