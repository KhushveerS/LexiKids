import { useRef, useState } from 'react';
import { useAuthStore } from '../store/useAuthStore';

export type VoiceState = 'idle' | 'recording' | 'processing' | 'speaking';

const MIN_RECORDING_MS = 500; // prevent instant stop

export function useVoice(onTranscript: (text: string) => void) {
  const [voiceState, setVoiceState] = useState<VoiceState>('idle');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const recordingStartRef = useRef<number>(0);

  async function startRecording() {
    if (voiceState !== 'idle') return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      // Pick a supported mime type
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : 'audio/ogg';

      const recorder = new MediaRecorder(stream, { mimeType });
      chunksRef.current = [];
      recordingStartRef.current = Date.now();

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        processAudio(mimeType);
      };

      mediaRecorderRef.current = recorder;
      recorder.start(100); // collect data every 100ms
      setVoiceState('recording');
    } catch (err) {
      console.error('Microphone access denied:', err);
      setVoiceState('idle');
    }
  }

  function stopRecording() {
    if (mediaRecorderRef.current?.state !== 'recording') return;

    const elapsed = Date.now() - recordingStartRef.current;
    if (elapsed < MIN_RECORDING_MS) {
      // Too short — wait a bit then stop
      setTimeout(() => {
        if (mediaRecorderRef.current?.state === 'recording') {
          mediaRecorderRef.current.stop();
        }
      }, MIN_RECORDING_MS - elapsed);
    } else {
      mediaRecorderRef.current.stop();
    }
  }

  // Toggle: if idle → start, if recording → stop
  function toggleRecording() {
    if (voiceState === 'idle') {
      startRecording();
    } else if (voiceState === 'recording') {
      stopRecording();
    }
  }

  async function processAudio(mimeType: string) {
    setVoiceState('processing');
    try {
      const blob = new Blob(chunksRef.current, { type: mimeType });
      if (blob.size < 1000) {
        // Too small — likely no audio captured
        setVoiceState('idle');
        return;
      }

      const formData = new FormData();
      const ext = mimeType.includes('ogg') ? 'ogg' : 'webm';
      formData.append('audio', blob, `audio.${ext}`);

      const token = useAuthStore.getState().accessToken;
      const transcribeRes = await fetch('/api/voice/transcribe', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      if (!transcribeRes.ok) throw new Error('Transcription failed');
      const { text } = await transcribeRes.json();

      if (!text?.trim()) {
        setVoiceState('idle');
        return;
      }

      onTranscript(text);
    } catch (err) {
      console.error('Voice processing error:', err);
      setVoiceState('idle');
    }
  }

  async function speakText(text: string) {
    setVoiceState('speaking');
    try {
      const token = useAuthStore.getState().accessToken;
      const res = await fetch('/api/voice/speak', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ text }),
      });
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);

      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }

      const audio = new Audio(url);
      audioRef.current = audio;
      audio.onended = () => { setVoiceState('idle'); URL.revokeObjectURL(url); };
      audio.onerror = () => { setVoiceState('idle'); URL.revokeObjectURL(url); };
      await audio.play();
    } catch {
      setVoiceState('idle');
    }
  }

  function stopSpeaking() {
    audioRef.current?.pause();
    audioRef.current = null;
    setVoiceState('idle');
  }

  return {
    voiceState,
    setVoiceState,
    toggleRecording,
    startRecording,
    stopRecording,
    speakText,
    stopSpeaking,
  };
}
