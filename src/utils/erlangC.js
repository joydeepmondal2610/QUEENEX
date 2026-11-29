/**
 * Erlang-C Queueing Model Engine for QUEUENX - JGEC Smart Queue Management System
 * Based on M/M/c multi-server queueing theory:
 * 
 * Formulas:
 * 1. Counter Utilization:
 *    \rho = \lambda / (c * \mu)
 * 
 * 2. Probability of Delay (Erlang-C Formula):
 *    P_{wait} = [ ((\lambda/\mu)^c / (c! * (1 - \rho))) ] / [ \sum_{n=0}^{c-1} ((\lambda/\mu)^n / n!) + ((\lambda/\mu)^c / (c! * (1 - \rho))) ]
 * 
 * 3. Expected Waiting Time Before Service:
 *    W_q = P_{wait} / (c * \mu - \lambda)
 * 
 * Where:
 *   \lambda = Average customer arrival rate (customers/min)
 *   \mu = Average service rate per counter (1 / avgServiceTimeMinutes)
 *   c = Number of active counters
 *   \rho = Counter utilization factor (< 1 for equilibrium)
 *   P_{wait} = Probability that a customer must wait before being served
 *   W_q = Expected waiting time in queue before service begins
 */

export function factorial(n) {
  if (n < 0) return 1;
  let res = 1;
  for (let i = 2; i <= n; i++) {
    res *= i;
  }
  return res;
}

/**
 * Calculate Erlang-C queueing metrics
 * @param {Object} params
 * @param {number} params.lambda - Arrival rate (customers per minute)
 * @param {number} params.mu - Service rate per counter (customers per minute)
 * @param {number} params.c - Number of active counters (c >= 1)
 * @returns {Object} Erlang-C model metrics
 */
export function calculateErlangC({ lambda, mu, c }) {
  const activeCounters = Math.max(1, Math.floor(c || 1));
  const serviceRate = Math.max(0.001, mu || 0.2); // default ~5 min service
  const arrivalRate = Math.max(0.001, lambda || 0.15); // default ~9 arrivals/hr

  const A = arrivalRate / serviceRate; // Offered traffic in Erlangs
  const rho = arrivalRate / (activeCounters * serviceRate); // Utilization

  // Check stability
  const isStable = rho < 1;
  const safeRho = Math.min(0.98, Math.max(0.01, rho));

  // Denominator Part 1: sum_{n=0}^{c-1} (A^n / n!)
  let sumPart = 0;
  for (let n = 0; n < activeCounters; n++) {
    sumPart += Math.pow(A, n) / factorial(n);
  }

  // Denominator Part 2 & Numerator: (A^c / (c! * (1 - safeRho)))
  const cFactorial = factorial(activeCounters);
  const topTerm = Math.pow(A, activeCounters) / (cFactorial * (1 - safeRho));

  // Probability of having to wait (P_wait)
  const P_wait = Math.min(1, Math.max(0, topTerm / (sumPart + topTerm)));

  // Expected waiting time in queue (W_q) in minutes
  const denomWq = Math.max(0.001, (activeCounters * serviceRate) - (isStable ? arrivalRate : (activeCounters * serviceRate * 0.98)));
  const W_q = P_wait / denomWq;

  return {
    lambda: arrivalRate,
    mu: serviceRate,
    c: activeCounters,
    A: parseFloat(A.toFixed(4)),
    rho: parseFloat(rho.toFixed(4)),
    rhoPercent: Math.round(rho * 100),
    isStable,
    P_wait: parseFloat(P_wait.toFixed(4)),
    P_waitPercent: Math.round(P_wait * 100),
    W_q: parseFloat(W_q.toFixed(2)),
    avgServiceTimeMinutes: parseFloat((1 / serviceRate).toFixed(1))
  };
}

/**
 * Calculate token-specific waiting time for an individual student in line
 * combining Erlang-C probability of delay and queue position
 * 
 * @param {Object} params
 * @param {number} params.position - 1-based position in waiting queue
 * @param {number} params.avgServiceTimeMinutes - Average service time in minutes
 * @param {number} params.activeCountersCount - Number of currently active counters
 * @param {number} [params.recentArrivalRate] - Optional measured arrival rate
 * @returns {Object} Detailed wait time prediction with formula breakdown
 */
export function calculateTokenWaitErlangC({
  position,
  avgServiceTimeMinutes = 5,
  activeCountersCount = 1,
  recentArrivalRate = null
}) {
  const c = Math.max(1, activeCountersCount || 1);
  const avgServiceTime = Math.max(1, avgServiceTimeMinutes || 5);
  const mu = 1 / avgServiceTime; // customers served per counter per minute

  // Derive arrival rate: if not provided, estimate based on realistic campus flow
  // Default to 75% traffic capacity for healthy campus operation
  const lambda = recentArrivalRate !== null && recentArrivalRate > 0
    ? recentArrivalRate
    : (c * mu) * 0.72;

  const erlang = calculateErlangC({ lambda, mu, c });

  if (position <= 0) {
    return {
      minutes: 0,
      formattedText: 'Now Serving / Ready',
      erlang
    };
  }

  // If student is 1st in line (position === 1):
  // Waiting time is Erlang-C expected wait before next counter becomes free: P_wait * (avgServiceTime / c)
  // If student is at position k > 1:
  // Each person ahead departs at average rate of c * mu, so time is:
  // (position - 1) / (c * mu) + W_q
  const queueDrainMinutes = (position - 1) * (avgServiceTime / c);
  const expectedWaitMinutes = erlang.P_wait * erlang.W_q + queueDrainMinutes;

  const roundedMinutes = Math.max(1, Math.round(expectedWaitMinutes));

  return {
    minutes: roundedMinutes,
    formattedText: `≈ ${roundedMinutes} min`,
    position,
    erlang,
    breakdown: {
      position,
      peopleAhead: Math.max(0, position - 1),
      avgServiceTimeMinutes: avgServiceTime,
      activeCounters: c,
      utilizationPercent: erlang.rhoPercent,
      probabilityWaitPercent: erlang.P_waitPercent,
      expectedQueueWait: erlang.W_q,
      formula: 'W_q = P_wait / (c·μ - λ)',
      erlangCFormula: 'P_wait = [ (λ/μ)^c / (c!(1-ρ)) ] / [ Σ (λ/μ)^n/n! + (λ/μ)^c / (c!(1-ρ)) ]'
    }
  };
}
