export class PCMPlayer {
  constructor(sampleRate = 24000) {
    this.sampleRate = sampleRate;
    this.audioCtx = null;
    this.nextStartTime = 0;
    this.isPlaying = false;
    this.queue = [];
    this.init();
  }

  init() {
    this.audioCtx = new (window.AudioContext || window.webkitAudioContext)({
      sampleRate: this.sampleRate,
    });
  }

  play(base64Audio) {
    const audioData = this.base64ToFloat32(base64Audio);
    
    // Resume context if suspended (browser autoplay policy)
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }

    const buffer = this.audioCtx.createBuffer(1, audioData.length, this.sampleRate);
    buffer.getChannelData(0).set(audioData);

    const source = this.audioCtx.createBufferSource();
    source.buffer = buffer;
    source.connect(this.audioCtx.destination);

    const currentTime = this.audioCtx.currentTime;
    // Schedule the next chunk to play immediately after the current one finishes
    // or immediately if there is no audio playing.
    const startTime = Math.max(currentTime, this.nextStartTime);
    
    source.start(startTime);
    this.nextStartTime = startTime + buffer.duration;
  }

  base64ToFloat32(base64) {
    const binaryString = window.atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    
    // Convert Int16 (from backend) to Float32 (for AudioContext)
    const int16Array = new Int16Array(bytes.buffer);
    const float32Array = new Float32Array(int16Array.length);
    
    for (let i = 0; i < int16Array.length; i++) {
        // Normalize Int16 to Float32 range [-1.0, 1.0]
        float32Array[i] = int16Array[i] / 32768.0;
    }
    
    return float32Array;
  }
}
