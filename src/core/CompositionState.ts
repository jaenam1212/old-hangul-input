import { composeHangul } from '../utils/hangulComposer';

export type KeyRole = 'initial' | 'medial' | 'final';

export class CompositionManager {
  private initial = '';
  private medial = '';
  private final = '';

  press(key: string, role?: KeyRole): { text: string; replace: boolean } {
    if (role === 'medial' && this.initial && !this.medial) {
      this.medial = key;
      return { text: composeHangul(this.initial, this.medial), replace: true };
    }
    if (role === 'final' && this.initial && this.medial && !this.final) {
      this.final = key;
      return { text: composeHangul(this.initial, this.medial, this.final), replace: true };
    }

    this.reset();
    if (role === 'initial') this.initial = key;
    return { text: key, replace: false };
  }

  reset(): void {
    this.initial = '';
    this.medial = '';
    this.final = '';
  }
}
