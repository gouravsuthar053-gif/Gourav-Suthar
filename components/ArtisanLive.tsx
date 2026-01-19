
import React, { useEffect, useRef, useState } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { X, Mic, MicOff, Video, VideoOff, PhoneOff, Sparkles, Loader2, MessageSquare } from 'lucide-react';

interface ArtisanLiveProps {
  onClose: () => void;
}

export const ArtisanLive: React.FC<ArtisanLiveProps> = ({ onClose }) => {
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(true);
  const [isMicOn, setIsMicOn] = useState(true);
  const [isCameraOn, setIsCameraOn] = useState(true);
  const [transcription, setTranscription] = useState<{ role: string; text: string }[]>([]);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sessionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const outAudioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  // Base64 helpers
  const encode = (bytes: Uint8Array) => {
    let binary = '';
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) binary += String.fromCharCode(bytes[i]);
    return btoa(binary);
  };

  const decode = (base64: string) => {
    const binaryString = atob(base64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);
    return bytes;
  };

  async function decodeAudioData(data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number): Promise<AudioBuffer> {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
    for (let channel = 0; channel < numChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < frameCount; i++) {
        channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
      }
    }
    return buffer;
  }

  const startSession = async () => {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
      if (videoRef.current) videoRef.current.srcObject = stream;

      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      outAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } },
          systemInstruction: 'You are the Master Carpenter for Timber & Soul. You provide real-time expert advice on wood types, restoration, and custom design. Be professional, poetic about timber, and incredibly helpful.',
          inputAudioTranscription: {},
          outputAudioTranscription: {},
        },
        callbacks: {
          onopen: () => {
            setIsConnected(true);
            setIsConnecting(false);
            
            // Stream Audio
            const source = audioContextRef.current!.createMediaStreamSource(stream);
            const scriptProcessor = audioContextRef.current!.createScriptProcessor(4096, 1, 1);
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const int16 = new Int16Array(inputData.length);
              for (let i = 0; i < inputData.length; i++) int16[i] = inputData[i] * 32768;
              const pcmBlob = { data: encode(new Uint8Array(int16.buffer)), mimeType: 'audio/pcm;rate=16000' };
              sessionPromise.then(s => s.sendRealtimeInput({ media: pcmBlob }));
            };
            source.connect(scriptProcessor);
            scriptProcessor.connect(audioContextRef.current!.destination);

            // Stream Video (Frames)
            const ctx = canvasRef.current?.getContext('2d');
            const interval = setInterval(() => {
              if (videoRef.current && canvasRef.current && ctx) {
                canvasRef.current.width = 320;
                canvasRef.current.height = 240;
                ctx.drawImage(videoRef.current, 0, 0, 320, 240);
                canvasRef.current.toBlob(async (blob) => {
                  if (blob) {
                    const reader = new FileReader();
                    reader.onloadend = () => {
                      const base64Data = (reader.result as string).split(',')[1];
                      sessionPromise.then(s => s.sendRealtimeInput({ media: { data: base64Data, mimeType: 'image/jpeg' } }));
                    };
                    reader.readAsDataURL(blob);
                  }
                }, 'image/jpeg', 0.5);
              }
            }, 1000);
            (sessionRef.current as any).frameInterval = interval;
          },
          onmessage: async (message: LiveServerMessage) => {
            if (message.serverContent?.modelTurn?.parts[0]?.inlineData?.data) {
              const base64 = message.serverContent.modelTurn.parts[0].inlineData.data;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outAudioContextRef.current!.currentTime);
              const buffer = await decodeAudioData(decode(base64), outAudioContextRef.current!, 24000, 1);
              const source = outAudioContextRef.current!.createBufferSource();
              source.buffer = buffer;
              source.connect(outAudioContextRef.current!.destination);
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += buffer.duration;
              sourcesRef.current.add(source);
              source.onended = () => sourcesRef.current.delete(source);
            }

            if (message.serverContent?.outputTranscription) {
              setTranscription(prev => [...prev.slice(-4), { role: 'Artisan', text: message.serverContent!.outputTranscription!.text }]);
            }
            if (message.serverContent?.inputTranscription) {
              setTranscription(prev => [...prev.slice(-4), { role: 'You', text: message.serverContent!.inputTranscription!.text }]);
            }

            if (message.serverContent?.interrupted) {
              sourcesRef.current.forEach(s => s.stop());
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
            }
          },
          onclose: () => setIsConnected(false),
          onerror: (e) => console.error('Live Error:', e)
        }
      });
      sessionRef.current = await sessionPromise;
    } catch (err) {
      console.error(err);
      onClose();
    }
  };

  useEffect(() => {
    startSession();
    return () => {
      if (sessionRef.current) {
        clearInterval(sessionRef.current.frameInterval);
        sessionRef.current.close();
      }
      sourcesRef.current.forEach(s => s.stop());
    };
  }, []);

  return (
    <div className="fixed inset-0 z-[100] bg-[#2d241e] flex flex-col items-center justify-center p-4 md:p-8 animate-in fade-in zoom-in-95">
      <div className="absolute top-8 left-8 flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-[#d4a373] flex items-center justify-center animate-pulse">
          <Sparkles className="text-[#2d241e]" size={20} />
        </div>
        <div>
          <h2 className="text-white font-black italic tracking-tighter text-xl">ARTISAN LIVE</h2>
          <p className="text-stone-400 text-[10px] font-bold uppercase tracking-widest">Connected to Workshop 01</p>
        </div>
      </div>

      <button onClick={onClose} className="absolute top-8 right-8 text-white/50 hover:text-white transition-colors">
        <X size={32} />
      </button>

      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
        {/* Main Video Area */}
        <div className="lg:col-span-2 relative aspect-video bg-black rounded-3xl overflow-hidden shadow-2xl border border-stone-800">
          <video ref={videoRef} autoPlay playsInline muted className={`w-full h-full object-cover transition-opacity duration-500 ${isCameraOn ? 'opacity-100' : 'opacity-0'}`} />
          {!isCameraOn && (
            <div className="absolute inset-0 flex items-center justify-center bg-stone-900">
              <div className="w-32 h-32 rounded-full bg-stone-800 flex items-center justify-center">
                <VideoOff size={48} className="text-stone-600" />
              </div>
            </div>
          )}
          
          <canvas ref={canvasRef} className="hidden" />

          {/* Transcription Overlay */}
          <div className="absolute bottom-8 left-8 right-8 pointer-events-none space-y-2">
            {transcription.map((t, i) => (
              <div key={i} className={`flex gap-2 animate-in slide-in-from-bottom-2 duration-500 ${t.role === 'You' ? 'justify-end' : 'justify-start'}`}>
                <div className={`px-4 py-2 rounded-2xl text-xs font-bold shadow-lg backdrop-blur-md ${t.role === 'You' ? 'bg-white/10 text-stone-300' : 'bg-[#d4a373]/90 text-[#2d241e]'}`}>
                  <span className="opacity-50 mr-2 uppercase text-[8px]">{t.role}</span> {t.text}
                </div>
              </div>
            ))}
          </div>

          {isConnecting && (
            <div className="absolute inset-0 bg-[#2d241e]/80 flex flex-col items-center justify-center backdrop-blur-xl">
              <Loader2 className="text-[#d4a373] animate-spin mb-4" size={48} />
              <p className="text-white font-black uppercase tracking-widest text-sm italic">Connecting to Master Artisan...</p>
            </div>
          )}
        </div>

        {/* Sidebar Info & Controls */}
        <div className="flex flex-col justify-between bg-stone-900/50 backdrop-blur-md p-8 rounded-3xl border border-white/5">
          <div className="space-y-6">
            <div className="flex items-center gap-4 p-4 bg-white/5 rounded-2xl border border-white/5">
              <div className="w-12 h-12 rounded-full bg-[#d4a373] overflow-hidden">
                <img src="https://images.unsplash.com/photo-1590650153855-d9e808231d41?auto=format&fit=crop&q=80&w=100" alt="Carpenter" className="w-full h-full object-cover" />
              </div>
              <div>
                <p className="text-white font-black italic text-sm">Master Elias</p>
                <p className="text-[#d4a373] text-[10px] font-bold uppercase tracking-widest">34 Years of Craft</p>
              </div>
            </div>

            <div className="p-4 bg-stone-800/50 rounded-2xl border border-white/5">
              <div className="flex items-center gap-2 text-stone-400 mb-2">
                <MessageSquare size={14} />
                <span className="text-[10px] font-black uppercase tracking-widest">Artisan Tip</span>
              </div>
              <p className="text-stone-300 text-xs leading-relaxed italic">
                "Show me the grain of the piece you're working on, and I'll tell you its soul's story."
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button 
              onClick={() => setIsMicOn(!isMicOn)}
              className={`p-6 rounded-2xl flex flex-col items-center gap-2 transition-all ${isMicOn ? 'bg-white/10 text-white' : 'bg-red-500/20 text-red-500 border border-red-500/20'}`}
            >
              {isMicOn ? <Mic size={24} /> : <MicOff size={24} />}
              <span className="text-[10px] font-black uppercase tracking-widest">{isMicOn ? 'Mute' : 'Unmute'}</span>
            </button>
            <button 
              onClick={() => setIsCameraOn(!isCameraOn)}
              className={`p-6 rounded-2xl flex flex-col items-center gap-2 transition-all ${isCameraOn ? 'bg-white/10 text-white' : 'bg-red-500/20 text-red-500 border border-red-500/20'}`}
            >
              {isCameraOn ? <Video size={24} /> : <VideoOff size={24} />}
              <span className="text-[10px] font-black uppercase tracking-widest">{isCameraOn ? 'Cam Off' : 'Cam On'}</span>
            </button>
            <button 
              onClick={onClose}
              className="col-span-2 p-6 bg-red-600 hover:bg-red-700 text-white rounded-2xl flex items-center justify-center gap-3 transition-all transform active:scale-95 shadow-xl shadow-red-900/20"
            >
              <PhoneOff size={24} />
              <span className="text-sm font-black uppercase tracking-widest">End Consultation</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
