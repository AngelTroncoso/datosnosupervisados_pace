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

  // Initialize centroids by picking k random distinct points
  const indices = shuffleIndices(n, k);
  let centroids = indices.map((i) => [...normalized[i]]);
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

function shuffleIndices(n, k) {
  const all = Array.from({ length: n }, (_, i) => i);
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [all[i], all[j]] = [all[j], all[i]];
  }
  return all.slice(0, k);
}
