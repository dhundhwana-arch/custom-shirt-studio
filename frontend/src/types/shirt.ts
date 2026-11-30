export interface FabricItem {
  id: number;
  code: string;
  name: string;
  weave: string;
  color_hex: string;
  available: boolean;
  is_demo: boolean;
  notes: string;
}

export interface ShirtDesignConfig {
  collar: 'Spread' | 'Classic Point' | 'Mandarin' | 'Button-Down';
  sleeves: 'Full Sleeve' | 'Half Sleeve';
  cuffs: 'Single Barrel' | 'French Cuff' | 'Rounded';
  pockets: 'Left Chest' | 'None' | 'Dual Chest';
  buttons: 'Pearl White' | 'Smoke Grey' | 'Horn Brown' | 'Navy';
  thread: 'Matching' | 'Navy Contrast' | 'Brass Contrast';
  color: string;
  fit: 'Slim' | 'Regular' | 'Relaxed';
}

export const DEFAULT_SHIRT_DESIGN: ShirtDesignConfig = {
  collar: 'Spread',
  sleeves: 'Full Sleeve',
  cuffs: 'Single Barrel',
  pockets: 'Left Chest',
  buttons: 'Pearl White',
  thread: 'Matching',
  color: '#F8F9FA',
  fit: 'Regular',
};
