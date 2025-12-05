export interface ExtractedRow {
  [key: string]: string | number | null;
}

export interface ExtractionResult {
  data: ExtractedRow[];
  rawText: string;
}

export enum AppStatus {
  IDLE = 'IDLE',
  PROCESSING = 'PROCESSING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}