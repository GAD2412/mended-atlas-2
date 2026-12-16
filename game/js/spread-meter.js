// The Spreading Fracture meter. It fills with time; misses and hints feed it,
// mends drain it. When full, the fracture spreads: one dormant crack opens.
export const FIND_RELIEF = 8;
export const MISS_PENALTY = 4;
export const HINT_PENALTY = 6;

export class FractureMeter {
  constructor(capacitySeconds) {
    this.capacity = capacitySeconds;
    this.value = 0;
    this.enabled = capacitySeconds > 0;
  }

  get fraction() {
    return this.enabled ? Math.min(1, this.value / this.capacity) : 0;
  }

  get secondsLeft() {
    return Math.max(0, Math.ceil(this.capacity - this.value));
  }

  // Advance by dt seconds; true when the meter just filled.
  tick(dt) {
    if (!this.enabled) return false;
    this.value += dt;
    if (this.value >= this.capacity) {
      this.value = 0;
      return true;
    }
    return false;
  }

  feed(seconds) {
    if (this.enabled) this.value = Math.min(this.capacity - 0.25, this.value + seconds);
  }

  relieve(seconds) {
    if (this.enabled) this.value = Math.max(0, this.value - seconds);
  }

  stop() {
    this.enabled = false;
  }
}
