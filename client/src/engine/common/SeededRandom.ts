/**
 * Seeded xoshiro128** PRNG for reproducible algorithm runs.
 * All randomness in algorithm engines must use this PRNG.
 *
 * Time Complexity: O(1) per call
 * Space Complexity: O(1)
 *
 * @see https://prng.di.unimi.it/
 */
export class SeededRandom {
  private s: [number, number, number, number];

  constructor(seed: number) {
    // Initialize state using splitmix64
    this.s = [0, 0, 0, 0];
    this.s[0] = this.splitmix32(seed);
    this.s[1] = this.splitmix32(this.s[0]);
    this.s[2] = this.splitmix32(this.s[1]);
    this.s[3] = this.splitmix32(this.s[2]);
  }

  private splitmix32(h: number): number {
    h = Math.imul(h ^ (h >>> 16), 0x45d9f3b) >>> 0;
    h = Math.imul(h ^ (h >>> 16), 0x45d9f3b) >>> 0;
    return (h ^ (h >>> 16)) >>> 0;
  }

  private rotl(x: number, k: number): number {
    return ((x << k) | (x >>> (32 - k))) >>> 0;
  }

  /**
   * Returns a random 32-bit unsigned integer
   */
  nextUint32(): number {
    const result = Math.imul(this.rotl(Math.imul(this.s[1], 5) >>> 0, 7), 9) >>> 0;
    const t = (this.s[1] << 9) >>> 0;
    this.s[2] = (this.s[2] ^ this.s[0]) >>> 0;
    this.s[3] = (this.s[3] ^ this.s[1]) >>> 0;
    this.s[1] = (this.s[1] ^ this.s[2]) >>> 0;
    this.s[0] = (this.s[0] ^ this.s[3]) >>> 0;
    this.s[2] = (this.s[2] ^ t) >>> 0;
    this.s[3] = this.rotl(this.s[3], 11);
    return result;
  }

  /**
   * Returns a random float in [0, 1)
   */
  random(): number {
    return this.nextUint32() / 0x100000000;
  }

  /**
   * Returns a random integer in [min, max) (exclusive max)
   * @param min - minimum value (inclusive)
   * @param max - maximum value (exclusive)
   */
  randomInt(min: number, max: number): number {
    return Math.floor(this.random() * (max - min)) + min;
  }

  /**
   * Returns a random float in [min, max)
   * @param min - minimum value
   * @param max - maximum value
   */
  randomFloat(min: number, max: number): number {
    return this.random() * (max - min) + min;
  }

  /**
   * Returns a random element from an array
   * @param arr - array to pick from
   */
  pick<T>(arr: T[]): T {
    return arr[this.randomInt(0, arr.length)];
  }

  /**
   * Shuffles an array in-place using Fisher-Yates algorithm
   * @param arr - array to shuffle
   */
  shuffle<T>(arr: T[]): T[] {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = this.randomInt(0, i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  /**
   * Returns a random Gaussian sample using Box-Muller transform
   * @param mean - mean of distribution
   * @param stddev - standard deviation
   */
  gaussian(mean: number = 0, stddev: number = 1): number {
    const u1 = this.random();
    const u2 = this.random();
    const z0 = Math.sqrt(-2 * Math.log(u1 + 1e-10)) * Math.cos(2 * Math.PI * u2);
    return z0 * stddev + mean;
  }
}
