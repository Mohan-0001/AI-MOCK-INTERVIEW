import { GoogleGenAI, Modality } from "@google/genai";

// Initialize Gen AI client
const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});
console.log("API Key in liveSession.js:", process.env.GEMINI_API_KEY);
export async function startLiveSession(socket) {
    //   const session = await ai.live.connect({
    //     model: "gemini-2.5-flash-native-audio-preview-12-2025",
    //     config: {
    //       responseModalities: [Modality.AUDIO]
    //     },
    //     callbacks: {
    //       onopen: () => console.log("Live session connected"),
    //       onmessage: (msg) => {
    //         socket.emit("ai_response", msg);
    //       },
    //       onerror: (err) => {
    //         console.error("Live API error", err);
    //       }
    //     }
    //   });


    const session = await ai.live.connect({
        model: "gemini-2.5-flash-native-audio-preview-12-2025",
        config: {
            responseModalities: [Modality.AUDIO],
            inputAudioTranscription: {},   // 👈 ADD THIS
        },
        callbacks: {
            onopen: () => console.log("Live session connected"),

            onmessage: (msg) => {
                console.log("RAW MESSAGE:", JSON.stringify(msg, null, 2));

                // ✅ Correct transcription location
                if (msg.serverContent?.inputTranscription?.text) {
                    const transcript = msg.serverContent.inputTranscription.text;
                    console.log("User said:", transcript);

                    socket.emit("stt_transcript", transcript);
                }

                // ✅ AI audio response
                if (msg.serverContent?.modelTurn?.parts) {
                    const parts = msg.serverContent.modelTurn.parts;

                    for (const part of parts) {
                        if (part.inlineData?.data) {
                            socket.emit("ai_response", {
                                audio: part.inlineData.data
                            });
                        }
                    }
                }
            },

            onerror: (err) => console.error("Live API error", err)
        }

    });


    socket.on("audio_chunk", async (base64) => {
        await session.sendRealtimeInput({
            audio: {
                data: base64,
                mimeType: "audio/pcm;rate=16000"
            }
        });
    });




    socket.on("disconnect", () => {
        session.close();
    });
}
