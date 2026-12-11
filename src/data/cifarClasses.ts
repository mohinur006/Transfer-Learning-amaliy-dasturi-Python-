import { CifarClassInfo } from '../types/ml';

export const CIFAR_CLASSES: CifarClassInfo[] = [
  {
    id: 0,
    key: 'airplane',
    nameUz: 'Samolyot',
    nameEn: 'Airplane',
    imageUrl: '/src/assets/images/cifar_airplane_1796962878933.jpg',
    dominantHue: '#38bdf8',
    confusedWith: [2, 8],
  },
  {
    id: 1,
    key: 'automobile',
    nameUz: 'Avtomobil',
    nameEn: 'Automobile',
    imageUrl: '/src/assets/images/cifar_automobile_1796962879023.jpg',
    dominantHue: '#64748b',
    confusedWith: [9, 8],
  },
  {
    id: 2,
    key: 'bird',
    nameUz: 'Qush',
    nameEn: 'Bird',
    dominantHue: '#0ea5e9',
    confusedWith: [0, 6],
  },
  {
    id: 3,
    key: 'cat',
    nameUz: 'Mushuk',
    nameEn: 'Cat',
    imageUrl: '/src/assets/images/cifar_cat_1796962880417.jpg',
    dominantHue: '#d97706',
    confusedWith: [5, 4],
  },
  {
    id: 4,
    key: 'deer',
    nameUz: 'Kiyik',
    nameEn: 'Deer',
    dominantHue: '#92400e',
    confusedWith: [7, 3],
  },
  {
    id: 5,
    key: 'dog',
    nameUz: 'It',
    nameEn: 'Dog',
    dominantHue: '#b45309',
    confusedWith: [3, 7],
  },
  {
    id: 6,
    key: 'frog',
    nameUz: 'Qurbaqa',
    nameEn: 'Frog',
    imageUrl: '/src/assets/images/cifar_frog_1796962881648.jpg',
    dominantHue: '#16a34a',
    confusedWith: [2, 4],
  },
  {
    id: 7,
    key: 'horse',
    nameUz: 'Ot',
    nameEn: 'Horse',
    imageUrl: '/src/assets/images/cifar_horse_1796962879809.jpg',
    dominantHue: '#9a3412',
    confusedWith: [4, 5],
  },
  {
    id: 8,
    key: 'ship',
    nameUz: 'Kema',
    nameEn: 'Ship',
    imageUrl: '/src/assets/images/cifar_ship_1796962880410.jpg',
    dominantHue: '#0369a1',
    confusedWith: [0, 1],
  },
  {
    id: 9,
    key: 'truck',
    nameUz: 'Yuk mashinasi',
    nameEn: 'Truck',
    dominantHue: '#dc2626',
    confusedWith: [1, 8],
  },
];

/**
 * Draws crisp synthetic scenes on a 2D canvas for the 4 classes without generated photos
 * (Bird, Deer, Dog, Truck) so every CIFAR-10 class supports full 32x32 / 96x96 / [-1, 1] pixel inspection.
 */
export function drawSyntheticCifarScene(
  ctx: CanvasRenderingContext2D,
  classKey: string,
  width: number,
  height: number
): void {
  ctx.clearRect(0, 0, width, height);

  if (classKey === 'bird') {
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, '#bae6fd');
    sky.addColorStop(1, '#e0f2fe');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    // Branch
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = width * 0.06;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(width * 0.1, height * 0.78);
    ctx.quadraticCurveTo(width * 0.5, height * 0.72, width * 0.9, height * 0.82);
    ctx.stroke();

    // Bird body
    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.ellipse(width * 0.48, height * 0.56, width * 0.22, height * 0.16, -0.25, 0, Math.PI * 2);
    ctx.fill();

    // Breast
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.ellipse(width * 0.55, height * 0.6, width * 0.12, height * 0.11, 0, 0, Math.PI * 2);
    ctx.fill();

    // Head
    ctx.fillStyle = '#0369a1';
    ctx.beginPath();
    ctx.arc(width * 0.62, height * 0.41, width * 0.11, 0, Math.PI * 2);
    ctx.fill();

    // Tail
    ctx.fillStyle = '#0c4a6e';
    ctx.beginPath();
    ctx.moveTo(width * 0.3, height * 0.6);
    ctx.lineTo(width * 0.14, height * 0.72);
    ctx.lineTo(width * 0.26, height * 0.68);
    ctx.closePath();
    ctx.fill();

    // Beak
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.moveTo(width * 0.72, height * 0.39);
    ctx.lineTo(width * 0.83, height * 0.42);
    ctx.lineTo(width * 0.72, height * 0.45);
    ctx.closePath();
    ctx.fill();

    // Eye
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(width * 0.65, height * 0.39, width * 0.022, 0, Math.PI * 2);
    ctx.fill();
  } else if (classKey === 'deer') {
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, '#dcfce7');
    bg.addColorStop(0.55, '#86efac');
    bg.addColorStop(1, '#4ade80');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Meadow floor
    ctx.fillStyle = '#15803d';
    ctx.fillRect(0, height * 0.68, width, height * 0.32);

    // Legs
    ctx.fillStyle = '#92400e';
    const legW = width * 0.05;
    ctx.fillRect(width * 0.35, height * 0.58, legW, height * 0.24);
    ctx.fillRect(width * 0.44, height * 0.58, legW, height * 0.22);
    ctx.fillRect(width * 0.58, height * 0.58, legW, height * 0.24);
    ctx.fillRect(width * 0.66, height * 0.58, legW, height * 0.22);

    // Torso
    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.ellipse(width * 0.52, height * 0.54, width * 0.2, height * 0.11, 0, 0, Math.PI * 2);
    ctx.fill();

    // Neck & Head
    ctx.beginPath();
    ctx.moveTo(width * 0.36, height * 0.52);
    ctx.lineTo(width * 0.3, height * 0.34);
    ctx.lineTo(width * 0.38, height * 0.34);
    ctx.lineTo(width * 0.42, height * 0.5);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(width * 0.32, height * 0.34, width * 0.08, height * 0.055, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // Antlers
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = width * 0.025;
    ctx.beginPath();
    ctx.moveTo(width * 0.34, height * 0.29);
    ctx.lineTo(width * 0.36, height * 0.17);
    ctx.moveTo(width * 0.35, height * 0.23);
    ctx.lineTo(width * 0.42, height * 0.2);
    ctx.moveTo(width * 0.31, height * 0.29);
    ctx.lineTo(width * 0.27, height * 0.18);
    ctx.stroke();

    // Eye
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(width * 0.29, height * 0.33, width * 0.018, 0, Math.PI * 2);
    ctx.fill();
  } else if (classKey === 'dog') {
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, '#fef3c7');
    bg.addColorStop(1, '#fde68a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Grass base
    ctx.fillStyle = '#65a30d';
    ctx.fillRect(0, height * 0.74, width, height * 0.26);

    // Floppy Ears
    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.ellipse(width * 0.31, height * 0.43, width * 0.075, height * 0.14, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(width * 0.69, height * 0.43, width * 0.075, height * 0.14, -0.25, 0, Math.PI * 2);
    ctx.fill();

    // Shoulders
    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.ellipse(width * 0.5, height * 0.72, width * 0.22, height * 0.18, 0, 0, Math.PI * 2);
    ctx.fill();

    // Head
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(width * 0.5, height * 0.44, width * 0.18, 0, Math.PI * 2);
    ctx.fill();

    // Muzzle
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.ellipse(width * 0.5, height * 0.51, width * 0.1, height * 0.075, 0, 0, Math.PI * 2);
    ctx.fill();

    // Nose & Eyes
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.ellipse(width * 0.5, height * 0.48, width * 0.04, height * 0.028, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(width * 0.43, height * 0.4, width * 0.025, 0, Math.PI * 2);
    ctx.arc(width * 0.57, height * 0.4, width * 0.025, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // truck
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, '#e0f2fe');
    sky.addColorStop(0.65, '#f8fafc');
    sky.addColorStop(0.65, '#475569');
    sky.addColorStop(1, '#334155');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    // Cargo trailer
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(width * 0.12, height * 0.3, width * 0.52, height * 0.34);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = Math.max(1, width * 0.015);
    ctx.strokeRect(width * 0.12, height * 0.3, width * 0.52, height * 0.34);

    // Cab
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(width * 0.65, height * 0.4, width * 0.22, height * 0.24);
    ctx.fillRect(width * 0.65, height * 0.34, width * 0.16, height * 0.08);

    // Windshield
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(width * 0.69, height * 0.36, width * 0.11, height * 0.11);

    // Chassis
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(width * 0.12, height * 0.64, width * 0.76, height * 0.05);

    // Wheels
    const wheelPositions = [0.24, 0.4, 0.76];
    wheelPositions.forEach((wx) => {
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(width * wx, height * 0.7, width * 0.07, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.arc(width * wx, height * 0.7, width * 0.032, 0, Math.PI * 2);
      ctx.fill();
    });
  }
}
