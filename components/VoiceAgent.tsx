
import React, { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Volume2, XCircle, Power } from 'lucide-react';
import { GoogleGenAI, LiveServerMessage, Modality } from "@google/genai";
import { VOICE_SYSTEM_INSTRUCTION } from '../contextData';
import { createBlob, decodeAudioData } from '../utils/audioUtils';

export const VoiceAgent: React.FC = () => {
  const [isActive, setIsActive] = useState(false);
  const [status, setStatus] = useState<'disconnected' | 'connecting' | 'connected' | 'speaking'>('disconnected');
  
  // Audio handling refs
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceNodeRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const sessionRef = useRef<any>(null); 
  const nextStartTimeRef = useRef<number>(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number | null>(null);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  // Visualizer Animation
  const animate = () => {
    if (!analyserRef.current || !canvasRef.current) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bufferLength = analyserRef.current.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    
    analyserRef.current.getByteFrequencyData(dataArray);

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const barWidth = (canvas.width / bufferLength) * 2.5;
    let barHeight;
    let x = 0;

    for (let i = 0; i < bufferLength; i++) {
      barHeight = dataArray[i] / 2;
      
      const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
      gradient.addColorStop(0, '#818cf8'); // Indigo 400
      gradient.addColorStop(1, '#4f46e5'); // Indigo 600

      ctx.fillStyle = gradient;
      ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);

      x += barWidth + 1;
    }

    animationFrameRef.current = requestAnimationFrame(animate);
  };

  const connect = async () => {
    setStatus('connecting');
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      // 1. Setup Audio Contexts
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      audioContextRef.current = audioCtx;
      
      // Setup Visualizer
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      analyserRef.current = analyser;
      
      // 2. Connect to Gemini Live
      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        config: {
          systemInstruction: VOICE_SYSTEM_INSTRUCTION,
          responseModalities: [Modality.AUDIO]
        },
        callbacks: {
          onopen: () => {
            console.log("Session opened");
            setStatus('connected');
            setIsActive(true);
            
            // Stream audio from mic
            navigator.mediaDevices.getUserMedia({ audio: { sampleRate: 16000, channelCount: 1 } })
              .then(stream => {
                streamRef.current = stream;
                
                // Input context specifically for mic (16k preferred for input)
                const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
                const source = inputCtx.createMediaStreamSource(stream);
                const processor = inputCtx.createScriptProcessor(4096, 1, 1);
                
                sourceNodeRef.current = source;

                processor.onaudioprocess = (e) => {
                  const inputData = e.inputBuffer.getChannelData(0);
                  const pcmBlob = createBlob(inputData);
                  
                  // Use sessionPromise to ensure we have the session
                  sessionPromise.then(session => {
                    session.sendRealtimeInput({ media: pcmBlob });
                  });
                };

                source.connect(processor);
                processor.connect(inputCtx.destination);
              })
              .catch(err => {
                console.error("Microphone error:", err);
                setStatus('disconnected');
              });
              
            // Start Visualizer
            animate();
          },
          onmessage: async (msg: LiveServerMessage) => {
            const base64Audio = msg.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (base64Audio) {
              setStatus('speaking');
              
              if (!audioContextRef.current) return;
              
              const audioBuffer = await decodeAudioData(
                base64Audio,
                audioContextRef.current,
                24000,
                1
              );

              // Schedule playback
              const currentTime = audioContextRef.current.currentTime;
              if (nextStartTimeRef.current < currentTime) {
                nextStartTimeRef.current = currentTime;
              }

              const source = audioContextRef.current.createBufferSource();
              source.buffer = audioBuffer;
              
              // Connect through analyser for visualization
              if (analyserRef.current) {
                source.connect(analyserRef.current);
                analyserRef.current.connect(audioContextRef.current.destination);
              } else {
                source.connect(audioContextRef.current.destination);
              }

              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += audioBuffer.duration;
              
              sourcesRef.current.add(source);
              source.onended = () => {
                sourcesRef.current.delete(source);
                // Simple heuristic: if no sources playing, we are back to connected/listening
                if (sourcesRef.current.size === 0) {
                   setStatus('connected');
                }
              };
            }
            
            if (msg.serverContent?.turnComplete) {
               // turn complete logic if needed
            }
          },
          onclose: () => {
            console.log("Session closed");
            stopSession();
          },
          onerror: (err) => {
            console.error("Session error", err);
            stopSession();
          }
        }
      });
      
      sessionRef.current = sessionPromise;

    } catch (error) {
      console.error("Failed to connect", error);
      setStatus('disconnected');
    }
  };

  const stopSession = () => {
    // Stop all audio sources
    sourcesRef.current.forEach(source => {
      try { source.stop(); } catch(e) {}
    });
    sourcesRef.current.clear();

    if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
    if (audioContextRef.current) audioContextRef.current.close();
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    
    // Clear Canvas
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    }

    sessionRef.current = null;
    setIsActive(false);
    setStatus('disconnected');
    nextStartTimeRef.current = 0;
  };

  useEffect(() => {
    return () => {
      stopSession();
    };
  }, []);

  return (
    <div className="h-full flex flex-col items-center justify-center p-6 bg-gradient-to-b from-indigo-50 to-white relative overflow-hidden">
      
      {/* Status Badge */}
      <div className={`absolute top-6 px-4 py-1.5 rounded-full text-sm font-medium flex items-center gap-2 transition-colors ${
        status === 'connected' ? 'bg-green-100 text-green-700' :
        status === 'speaking' ? 'bg-indigo-100 text-indigo-700' :
        status === 'connecting' ? 'bg-yellow-100 text-yellow-700' :
        'bg-slate-100 text-slate-600'
      }`}>
        <div className={`w-2 h-2 rounded-full ${
          status === 'connected' ? 'bg-green-500 animate-pulse' :
          status === 'speaking' ? 'bg-indigo-500 animate-bounce' :
          status === 'connecting' ? 'bg-yellow-500' :
          'bg-slate-400'
        }`} />
        {status === 'disconnected' ? 'Desconectado' : 
         status === 'connecting' ? 'Conectando...' : 
         status === 'speaking' ? 'Explorando Mentes Hablando...' : 'Escuchando...'}
      </div>

      {/* Main Visualizer Container */}
      <div className="relative w-full max-w-md aspect-square flex items-center justify-center">
        
        {/* Canvas Visualizer Overlay */}
        <canvas 
          ref={canvasRef} 
          width={400} 
          height={200}
          className="absolute bottom-0 left-0 w-full h-1/2 opacity-30 pointer-events-none"
        />

        {/* Central Icon/Animation */}
        <div className={`w-48 h-48 rounded-full flex items-center justify-center z-10 transition-all duration-500 ${
          status === 'speaking' ? 'bg-indigo-100 shadow-[0_0_60px_rgba(79,70,229,0.4)] scale-110' : 
          status === 'connected' ? 'bg-indigo-50 shadow-xl border-4 border-indigo-100' : 'bg-slate-100'
        }`}>
          {status === 'connecting' ? (
             <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          ) : (
             <Volume2 size={64} className={`transition-colors duration-300 ${
               status === 'speaking' ? 'text-indigo-600' : 
               status === 'connected' ? 'text-indigo-400' : 'text-slate-300'
             }`} />
          )}
        </div>
        
        {/* Ripple effects when connected */}
        {status === 'connected' && (
          <>
            <div className="absolute w-48 h-48 rounded-full border border-indigo-200 animate-ping opacity-20"></div>
            <div className="absolute w-64 h-64 rounded-full border border-indigo-100 animate-pulse opacity-20"></div>
          </>
        )}
      </div>

      <div className="mt-12 flex flex-col items-center gap-6 z-10">
        {!isActive ? (
          <button
            onClick={connect}
            className="flex items-center gap-3 px-8 py-4 bg-indigo-600 text-white rounded-full text-lg font-semibold hover:bg-indigo-700 transition-all shadow-lg hover:shadow-indigo-200 hover:-translate-y-1 active:translate-y-0"
          >
            <Mic size={24} />
            <span>Iniciar Conversación</span>
          </button>
        ) : (
          <button
            onClick={stopSession}
            className="flex items-center gap-3 px-8 py-4 bg-white text-red-500 border-2 border-red-100 rounded-full text-lg font-semibold hover:bg-red-50 hover:border-red-200 transition-all shadow-lg"
          >
            <Power size={24} />
            <span>Terminar Sesión</span>
          </button>
        )}
        
        <p className="text-slate-400 text-sm max-w-xs text-center">
          Hable con naturalidad sobre pedagogía y estrategias lúdicas.
        </p>
      </div>
    </div>
  );
};
