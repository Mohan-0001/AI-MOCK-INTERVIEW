export async function createAudioStream(onChunk) {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const audioCtx = new AudioContext({ sampleRate: 16000 });

  await audioCtx.audioWorklet.addModule("/processor.js");
  const source = audioCtx.createMediaStreamSource(stream);
  const worklet = new AudioWorkletNode(audioCtx, "pcm-processor");

  worklet.port.onmessage = (event) => {
    console.log(audioCtx.sampleRate);
    const pcmArray = event.data;
    const base64 = btoa(
      String.fromCharCode(...new Uint8Array(pcmArray.buffer))
    );
    onChunk(base64);
  };

  source.connect(worklet);
  worklet.connect(audioCtx.destination);
}
