import * as ss from 'simple-statistics';

/**
 * Compute descriptive statistics for each column.
 * @param {object[]} data
 * @param {string[]} columns
 * @returns {{ [col]: { mean, median, stdDev, min, max, q1, q3 } }}
 */
export function computeDescriptiveStats(data, columns) {
  const result = {};
  columns.forEach((col) => {
    const values = data
      .map((row) => Number(row[col]))
      .filter((v) => !isNaN(v));

    if (values.length === 0) {
      result[col] = { mean: 0, median: 0, stdDev: 0, min: 0, max: 0, q1: 0, q3: 0 };
      return;
    }

    const sorted = [...values].sort((a, b) => a - b);
    result[col] = {
      mean: ss.mean(values),
      median: ss.median(values),
      stdDev: values.length > 1 ? ss.standardDeviation(values) : 0,
      min: ss.min(values),
      max: ss.max(values),
      q1: ss.quantile(sorted, 0.25),
      q3: ss.quantile(sorted, 0.75),
    };
  });
  return result;
}

/**
 * Detect outliers in a column using IQR method.
 * @param {object[]} data
 * @param {string} column
 * @returns {number[]} indices of outlier rows
 */
export function detectOutliers(data, column) {
  const values = data.map((row) => Number(row[column]));
  const valid = values.filter((v) => !isNaN(v));
  if (valid.length < 4) return [];

  const sorted = [...valid].sort((a, b) => a - b);
  const q1 = ss.quantile(sorted, 0.25);
  const q3 = ss.quantile(sorted, 0.75);
  const iqr = q3 - q1;
  const lowerFence = q1 - 1.5 * iqr;
  const upperFence = q3 + 1.5 * iqr;

  return values
    .map((v, i) => (v < lowerFence || v > upperFence ? i : -1))
    .filter((i) => i !== -1);
}

/**
 * Compute Pearson correlation matrix for selected columns.
 * For each column pair, only rows where BOTH columns are non-NaN are used,
 * ensuring the two vectors are aligned to the same observations.
 * @param {object[]} data
 * @param {string[]} columns
 * @returns {number[][]} NxN matrix
 */
export function computeCorrelationMatrix(data, columns) {
  // Keep the full per-row numeric value (NaN preserved) for joint masking
  const rawVectors = columns.map((col) =>
    data.map((row) => Number(row[col]))
  );

  return columns.map((_, i) =>
    columns.map((_, j) => {
      if (i === j) return 1;
      // Build joint mask: indices where BOTH columns are non-NaN
      const jointA = [];
      const jointB = [];
      for (let r = 0; r < rawVectors[i].length; r++) {
        const a = rawVectors[i][r];
        const b = rawVectors[j][r];
        if (!isNaN(a) && !isNaN(b)) {
          jointA.push(a);
          jointB.push(b);
        }
      }
      if (jointA.length < 2) return 0;
      try {
        return ss.sampleCorrelation(jointA, jointB);
      } catch {
        return 0;
      }
    })
  );
}
