import React, { useEffect } from "react";
import io from "socket.io-client";
import { createAudioStream } from "./audioProcessor";
import { PCMPlayer } from "./pcmPlayer";

const socket = io("http://localhost:3001");

function App() {
  useEffect(() => {
    const player = new PCMPlayer(24000); // 24kHz is standard/default for Gemini Live 

    createAudioStream((base64) => {
      socket.emit("audio_chunk", base64);
    });

    socket.on("ai_response", (data) => {
      if (data.audio) {
        player.play(data.audio);
      }
    });

    return () => {
      socket.off("ai_response");
    }
  }, []);

  return (
    <div>
      <h1>Gemini Live Interview Platform</h1>
      <p>Speak into your mic — AI will respond in real time.</p>
    </div>
  );
}

export default App;
