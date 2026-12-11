import { CIFAR_CLASSES } from '../data/cifarClasses';
import { EpochRecord, InferencePrediction, LabConfig, LayerSpec } from '../types/ml';

export const DEFAULT_CONFIG: LabConfig = {
  trainSize: 2000,
  testSize: 500,
  imgSize: 96,
  batchSize: 32,
  freezeBase: true,
  dropoutRate: 0.2,
  optimizer: 'adam',
  learningRate: 0.001,
  epochs: 5,
};

export const BASE_TOTAL_PARAMS = 2_257_984;
export const BASE_BN_NON_TRAINABLE = 34_112;
export const DENSE_HEAD_PARAMS = 12_810; // 1280 * 10 + 10

export function getParameterSummary(freezeBase: boolean) {
  const totalParams = BASE_TOTAL_PARAMS + DENSE_HEAD_PARAMS;
  if (freezeBase) {
    return {
      totalParams,
      trainableParams: DENSE_HEAD_PARAMS,
      nonTrainableParams: BASE_TOTAL_PARAMS,
    };
  }
  const trainableParams = BASE_TOTAL_PARAMS - BASE_BN_NON_TRAINABLE + DENSE_HEAD_PARAMS;
  return {
    totalParams,
    trainableParams,
    nonTrainableParams: BASE_BN_NON_TRAINABLE,
  };
}

export function getLayerSpecs(config: LabConfig): LayerSpec[] {
  const featureGrid = config.imgSize === 96 ? 3 : config.imgSize === 128 ? 4 : 5;
  const baseTrainable = config.freezeBase ? 0 : BASE_TOTAL_PARAMS - BASE_BN_NON_TRAINABLE;
  const baseNonTrainable = config.freezeBase ? BASE_TOTAL_PARAMS : BASE_BN_NON_TRAINABLE;

  return [
    {
      id: 'input',
      titleUz: 'Kirish qatlami (Input)',
      titleEn: 'Input Layer',
      kerasLine: `input_shape=(${config.imgSize}, ${config.imgSize}, 3)`,
      inputShape: `(None, 32, 32, 3)`,
      outputShape: `(None, ${config.imgSize}, ${config.imgSize}, 3)`,
      trainableParams: 0,
      nonTrainableParams: 0,
      descriptionUz: `Asl 32×32 piksel CIFAR-10 tasvirini ${config.imgSize}×${config.imgSize} o'lchamga keltiradi va RGB qiymatlarini [-1, +1] oralig'iga normallashtiradi.`,
      descriptionEn: `Resizes original 32×32 CIFAR-10 images to ${config.imgSize}×${config.imgSize} and normalizes RGB channels into [-1, +1].`,
    },
    {
      id: 'mobilenet',
      titleUz: 'MobileNetV2 Asosi (ImageNet)',
      titleEn: 'MobileNetV2 Backbone (ImageNet)',
      kerasLine: `base_model = MobileNetV2(input_shape=(${config.imgSize}, ${config.imgSize}, 3), include_top=False, weights='imagenet')`,
      inputShape: `(None, ${config.imgSize}, ${config.imgSize}, 3)`,
      outputShape: `(None, ${featureGrid}, ${featureGrid}, 1280)`,
      trainableParams: baseTrainable,
      nonTrainableParams: baseNonTrainable,
      descriptionUz: config.freezeBase
        ? "ImageNet'da o'rgatilgan 2.25M vazn muzlatilgan (trainable = False). Tasvirdan chetlar, tekstura va shakl xususiyatlarini ajratib beradi."
        : "Barcha konvolyutsiya bloklari ochilgan (trainable = True). Kichik dataset va katta Learning Rate bilan overfitting xavfi oshadi.",
      descriptionEn: config.freezeBase
        ? '2.25M ImageNet weights are frozen (trainable = False), acting as a stable visual feature extractor.'
        : 'All convolutional blocks are unfrozen (trainable = True). High learning rates on small datasets can trigger overfitting.',
    },
    {
      id: 'gap',
      titleUz: 'GlobalAveragePooling2D',
      titleEn: 'GlobalAveragePooling2D',
      kerasLine: 'layers.GlobalAveragePooling2D()',
      inputShape: `(None, ${featureGrid}, ${featureGrid}, 1280)`,
      outputShape: '(None, 1280)',
      trainableParams: 0,
      nonTrainableParams: 0,
      descriptionUz: `Har bir ${featureGrid}×${featureGrid} xususiyat xaritasining o'rtacha qiymatini olib, 1280 o'lchamli ixcham vektorga siqadi.`,
      descriptionEn: `Averages each ${featureGrid}×${featureGrid} feature map into a single 1280-dimensional feature vector.`,
    },
    {
      id: 'dropout',
      titleUz: `Dropout (${config.dropoutRate.toFixed(2)})`,
      titleEn: `Dropout (${config.dropoutRate.toFixed(2)})`,
      kerasLine: `layers.Dropout(${config.dropoutRate.toFixed(2)})`,
      inputShape: '(None, 1280)',
      outputShape: '(None, 1280)',
      trainableParams: 0,
      nonTrainableParams: 0,
      descriptionUz: `O'qitish vaqtida tasodifiy ${Math.round(config.dropoutRate * 100)}% neyronlarni o'chirib, modelning ma'lumotni yodlab olishini (overfitting) kamaytiradi.`,
      descriptionEn: `Randomly zeroes ${Math.round(config.dropoutRate * 100)}% of activations during training to prevent overfitting.`,
    },
    {
      id: 'dense',
      titleUz: 'Dense (10, Softmax)',
      titleEn: 'Dense (10, Softmax)',
      kerasLine: "layers.Dense(10, activation='softmax')",
      inputShape: '(None, 1280)',
      outputShape: '(None, 10)',
      trainableParams: DENSE_HEAD_PARAMS,
      nonTrainableParams: 0,
      descriptionUz: "1280 xususiyatni 10 ta CIFAR-10 sinfi bo'yicha ehtimollik taqsimotiga (yig'indisi = 1.0) aylantiruvchi yakuniy qatlam.",
      descriptionEn: 'Maps 1280 extracted features into calibrated probabilities summing to 1.0 across the 10 CIFAR-10 classes.',
    },
  ];
}

export function simulateTrainingHistory(config: LabConfig): EpochRecord[] {
  const records: EpochRecord[] = [];

  const dataScale = Math.min(1.06, Math.max(0.84, 0.88 + (config.trainSize / 5000) * 0.16));
  const resolutionBonus = config.imgSize === 96 ? 0 : config.imgSize === 128 ? 0.018 : 0.03;
  const optSpeed = config.optimizer === 'adam' ? 1.0 : config.optimizer === 'rmsprop' ? 0.92 : 0.62;
  const lrFactor =
    config.learningRate >= 0.005
      ? 0.91
      : config.learningRate <= 0.0002
      ? 0.82
      : 1.0;

  const isUnfrozenCollapse = !config.freezeBase && config.learningRate >= 0.0008 && config.trainSize <= 3000;
  const dropoutPenalty = config.dropoutRate < 0.1 ? 0.045 : config.dropoutRate > 0.45 ? 0.035 : 0;

  // Base time per epoch depends on trainSize, imgSize, and trainable mode
  const baseEpochSec =
    (config.trainSize / 2000) *
    (config.imgSize === 96 ? 2.4 : config.imgSize === 128 ? 3.8 : 5.6) *
    (config.freezeBase ? 1.0 : 2.35);

  for (let e = 1; e <= config.epochs; e++) {
    const progress = 1 - Math.exp(-0.58 * optSpeed * e);

    let trainAcc = 0.36 + 0.52 * progress * (config.freezeBase ? 0.98 : 1.12);
    if (!config.freezeBase) {
      trainAcc = Math.min(0.985, 0.28 + 0.72 * (1 - Math.exp(-0.68 * e)));
    }
    if (config.dropoutRate > 0.35) {
      trainAcc -= (config.dropoutRate - 0.3) * 0.14;
    }
    trainAcc = Math.min(0.992, Math.max(0.18, trainAcc));

    let valAcc = (0.44 + 0.395 * progress) * dataScale + resolutionBonus - dropoutPenalty;
    valAcc *= lrFactor;

    if (isUnfrozenCollapse) {
      // Unfrozen MobileNetV2 with standard LR overfits / breaks ImageNet BN statistics quickly
      const decay = Math.max(0, (e - 2) * 0.038);
      valAcc = Math.min(0.69, 0.52 + 0.17 * (1 - Math.exp(-0.7 * e))) - decay;
    } else if (!config.freezeBase) {
      // Careful fine-tuning with low LR
      valAcc = Math.min(0.895, valAcc + 0.025);
    }

    // Slight overfitting drift if dropout == 0 and epochs > 5
    if (config.dropoutRate < 0.08 && e > 5) {
      valAcc -= (e - 5) * 0.008;
    }

    // Deterministic gentle micro-variation so curve looks authentic
    const ripple = Math.sin(e * 2.1 + config.trainSize * 0.01) * 0.006;
    valAcc = Math.min(0.94, Math.max(0.15, valAcc + ripple));

    const trainLoss = Math.max(
      0.04,
      2.15 * Math.exp(-0.42 * optSpeed * e) + (1 - trainAcc) * 0.65
    );

    let valLoss = Math.max(
      0.21,
      1.85 * Math.exp(-0.38 * optSpeed * e) + (1 - valAcc) * 1.12
    );
    if (isUnfrozenCollapse && e >= 3) {
      valLoss += (e - 2) * 0.24;
    } else if (config.dropoutRate < 0.08 && e > 5) {
      valLoss += (e - 5) * 0.045;
    }

    records.push({
      epoch: e,
      trainLoss: Number(trainLoss.toFixed(4)),
      trainAcc: Number(trainAcc.toFixed(4)),
      valLoss: Number(valLoss.toFixed(4)),
      valAcc: Number(valAcc.toFixed(4)),
      durationSec: Number((baseEpochSec * (e === 1 ? 1.35 : 1.0)).toFixed(1)),
    });
  }

  return records;
}

export function buildConfusionMatrix(valAcc: number, testSize: number): number[][] {
  const perClass = Math.max(10, Math.round(testSize / 10));
  const matrix: number[][] = Array.from({ length: 10 }, () => Array(10).fill(0));

  for (let i = 0; i < 10; i++) {
    const classDifficultyOffset = i === 3 || i === 5 ? -0.05 : i === 0 || i === 8 ? 0.04 : 0;
    const classAcc = Math.min(0.97, Math.max(0.18, valAcc + classDifficultyOffset));
    const correct = Math.min(perClass, Math.max(1, Math.round(perClass * classAcc)));
    let remaining = perClass - correct;
    matrix[i][i] = correct;

    const confused = CIFAR_CLASSES[i].confusedWith;
    const primaryErr = Math.round(remaining * 0.52);
    const secondaryErr = Math.round(remaining * 0.28);

    matrix[i][confused[0]] += primaryErr;
    remaining -= primaryErr;

    matrix[i][confused[1]] += secondaryErr;
    remaining -= secondaryErr;

    let cursor = (i + 3) % 10;
    while (remaining > 0) {
      if (cursor !== i) {
        matrix[i][cursor] += 1;
        remaining -= 1;
      }
      cursor = (cursor + 1) % 10;
    }
  }

  return matrix;
}

/**
 * Generates realistic Softmax class probabilities for either a known CIFAR-10 sample
 * or a user-uploaded custom image (guided by actual canvas RGB channel statistics).
 */
export function predictSampleProbabilities(
  trueClassId: number | null,
  valAcc: number,
  rgbMeans?: { r: number; g: number; b: number }
): InferencePrediction[] {
  const scores = new Array(10).fill(0.01);

  if (trueClassId !== null) {
    const confidence = Math.min(0.95, Math.max(0.32, valAcc + 0.06));
    scores[trueClassId] = confidence;
    const confused = CIFAR_CLASSES[trueClassId].confusedWith;
    scores[confused[0]] = (1 - confidence) * 0.48;
    scores[confused[1]] = (1 - confidence) * 0.26;
    const rest = (1 - confidence) * 0.26;
    for (let i = 0; i < 10; i++) {
      if (i !== trueClassId && i !== confused[0] && i !== confused[1]) {
        scores[i] = rest / 7;
      }
    }
  } else if (rgbMeans) {
    // Heuristic mapping from real uploaded photo channel averages [-1, 1] to CIFAR-10 priors
    const { r, g, b } = rgbMeans;
    scores[0] = Math.max(0.05, 0.2 + b * 0.28 - g * 0.05); // Airplane (blue sky)
    scores[1] = Math.max(0.05, 0.16 + (1 - Math.abs(r - b)) * 0.14); // Automobile
    scores[2] = Math.max(0.05, 0.14 + b * 0.14 + g * 0.08); // Bird
    scores[3] = Math.max(0.05, 0.18 + r * 0.18 - b * 0.1); // Cat
    scores[4] = Math.max(0.05, 0.14 + g * 0.16 + r * 0.08); // Deer
    scores[5] = Math.max(0.05, 0.17 + r * 0.16 + g * 0.04); // Dog
    scores[6] = Math.max(0.05, 0.18 + g * 0.34 - r * 0.12); // Frog (green foliage)
    scores[7] = Math.max(0.05, 0.15 + g * 0.18 + r * 0.12); // Horse
    scores[8] = Math.max(0.05, 0.18 + b * 0.32 - r * 0.1); // Ship (ocean blue)
    scores[9] = Math.max(0.05, 0.15 + r * 0.12); // Truck
  }

  const sum = scores.reduce((acc, v) => acc + v, 0);
  return scores
    .map((val, idx) => ({
      classId: idx,
      probability: Number((val / sum).toFixed(4)),
    }))
    .sort((a, b) => b.probability - a.probability);
}

export function generatePythonScript(config: LabConfig): string {
  const optLine =
    config.optimizer === 'adam'
      ? `tf.keras.optimizers.Adam(learning_rate=${config.learningRate})`
      : config.optimizer === 'rmsprop'
      ? `tf.keras.optimizers.RMSprop(learning_rate=${config.learningRate})`
      : `tf.keras.optimizers.SGD(learning_rate=${config.learningRate}, momentum=0.9)`;

  return `import tensorflow as tf
from tensorflow.keras import layers, models
from tensorflow.keras.applications import MobileNetV2

# 1. MA'LUMOTLARNI YUKLASH (Misol sifatida CIFAR-10 datasetidan foydalanamiz)
(x_train, y_train), (x_test, y_test) = tf.keras.datasets.cifar10.load_data()

# Tanlangan hajm bo'yicha ajratib olish
x_train, y_train = x_train[:${config.trainSize}], y_train[:${config.trainSize}]
x_test, y_test = x_test[:${config.testSize}], y_test[:${config.testSize}]

# Tasvir o'lchamini MobileNetV2 talab qiladigan (${config.imgSize}x${config.imgSize}) o'lchamga keltiramiz va normallashtiramiz
IMG_SIZE = ${config.imgSize}

def preprocess(image, label):
    image = tf.image.resize(image, (IMG_SIZE, IMG_SIZE))
    image = tf.keras.applications.mobilenet_v2.preprocess_input(image)
    return image, label

train_ds = tf.data.Dataset.from_tensor_slices((x_train, y_train)).map(preprocess).batch(${config.batchSize})
test_ds = tf.data.Dataset.from_tensor_slices((x_test, y_test)).map(preprocess).batch(${config.batchSize})

# 2. OLDINDAN O'RGATILGAN MODELNI YUKLASH (Transfer Learning asosi)
base_model = MobileNetV2(
    input_shape=(IMG_SIZE, IMG_SIZE, 3),
    include_top=False,
    weights='imagenet'
)

# Bazaviy model vaznlarini boshqarish (Muzlatish / Ochish)
base_model.trainable = ${config.freezeBase ? 'False' : 'True'}

# 3. YANGI VAZIFA UCHUN QATLAM QO'SHISH
model = models.Sequential([
    base_model,
    layers.GlobalAveragePooling2D(),
    layers.Dropout(${config.dropoutRate.toFixed(2)}),
    layers.Dense(10, activation='softmax')
])

# 4. MODELNI KOMPILYATSIYA QILISH VA O'QITISH
model.compile(
    optimizer=${optLine},
    loss='sparse_categorical_crossentropy',
    metrics=['accuracy']
)

print("Model o'qitilmoqda...")
history = model.fit(train_ds, validation_data=test_ds, epochs=${config.epochs})

# 5. NATIJANI BAHOLASH
loss, accuracy = model.evaluate(test_ds)
print(f"\\nTest to'plamidagi aniqlik: {accuracy * 100:.2f}%")`;
}
