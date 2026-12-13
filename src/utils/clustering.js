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
