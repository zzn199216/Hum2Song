export interface Segment {
  segmentId: string;
  status: 'recording' | 'processing' | 'generated' | 'error' | 'local_recording';
  versions: Version[];
  meta: {
    key?: string
    bpm?: number
  }
  originalRecordingUrl?: string; // 原始录音URL
}

export interface Version {
  versionId: string;
  mode: 'follow' | 'imagine' | 'hybrid';
  score: number;
  midiUrl: string;
  selected?: boolean;
}

export interface CreateSegmentResponse {
  segmentId: string;
}

export interface GenerateVersionsRequest {
  mode: string;
  count: number;
}
