export type Language = 'uz' | 'en';

export type OptimizerType = 'adam' | 'sgd' | 'rmsprop';

export interface LabConfig {
  trainSize: number;
  testSize: number;
  imgSize: 96 | 128 | 160;
  batchSize: 16 | 32 | 64;
  freezeBase: boolean;
  dropoutRate: number;
  optimizer: OptimizerType;
  learningRate: number;
  epochs: number;
}

export interface EpochRecord {
  epoch: number;
  trainLoss: number;
  trainAcc: number;
  valLoss: number;
  valAcc: number;
  durationSec: number;
}

export type LayerId = 'input' | 'mobilenet' | 'gap' | 'dropout' | 'dense';

export interface LayerSpec {
  id: LayerId;
  titleUz: string;
  titleEn: string;
  kerasLine: string;
  inputShape: string;
  outputShape: string;
  trainableParams: number;
  nonTrainableParams: number;
  descriptionUz: string;
  descriptionEn: string;
}

export interface CifarClassInfo {
  id: number;
  key: string;
  nameUz: string;
  nameEn: string;
  imageUrl?: string;
  /** RGB dominant signature for heuristic custom-upload fallback & canvas fallback */
  dominantHue: string;
  confusedWith: number[];
}

export interface InferencePrediction {
  classId: number;
  probability: number;
}
