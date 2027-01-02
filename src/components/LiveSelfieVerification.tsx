import React, { useEffect, useRef, useState } from 'react';
import * as faceapi from '@vladmandic/face-api';
import { supabase } from '../lib/supabase';

interface LiveSelfieVerificationProps {
  onVerified: (data: { gender: string; verified: boolean }) => void;
  expectedGender: 'man' | 'woman';
  userId?: string;
}

const MALAYALAM_DIGITS: Record<string, string> = {
  '0': 'പൂജ്യം',
  '1': 'ഒന്ന്',
  '2': 'രണ്ട്',
  '3': 'മൂന്ന്',
  '4': 'നാല്',
  '5': 'അഞ്ച്',
  '6': 'ആറ്',
  '7': 'ഏഴ്',
  '8': 'എട്ട്',
  '9': 'ഒൻപത്',
};

const generateRandomCode = () => {
  const digits = Array.from({ length: 4 }, () => Math.floor(Math.random() * 10).toString());
  const words = digits.map((d) => MALAYALAM_DIGITS[d]).join(', ');
  return { digits: digits.join(' '), words };
};

export const LiveSelfieVerification: React.FC<LiveSelfieVerificationProps> = ({
  onVerified,
  expectedGender,
  userId,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [step, setStep] = useState<'face' | 'voice'>('face');
  const [faceDescriptor, setFaceDescriptor] = useState<number[] | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>('ക്യാമറ ലോഡ് ചെയ്യുന്നു...');
  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);

  const [otpData, setOtpData] = useState(generateRandomCode);
  const [isRecording, setIsRecording] = useState(false);
  const [recordProgress, setRecordProgress] = useState(0);

  useEffect(() => {
    const loadModels = async () => {
      try {
        const CDN_BASE = 'https://cdn.' + 'jsdelivr.net/npm/';
        const MODEL_URL = CDN_BASE + '@vladmandic/face-api/model';
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68TinyNet.loadFromUri(MODEL_URL),
          faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
          faceapi.nets.ageGenderNet.loadFromUri(MODEL_URL),
        ]);
        setModelsLoaded(true);
        setStatusMessage('വൃത്തത്തിനുള്ളിൽ നിങ്ങളുടെ മുഖം വ്യക്തമായി കാണിക്കുക');
      } catch (err) {
        console.error(err);
        setError('AI മോഡലുകൾ ലോഡ് ചെയ്യുന്നതിൽ പിശക്. ഇന്റർനെറ്റ് പരിശോധിക്കുക.');
      }
    };
    loadModels();
  }, []);

  useEffect(() => {
    let stream: MediaStream | null = null;
    const startCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: 480, height: 480 },
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        setError('ക്യാമറ ഓൺ ചെയ്യാൻ സാധിക്കുന്നില്ല. ബ്രൗസറിൽ ക്യാമറ പെർമിഷൻ നൽകുക.');
      }
    };
    if (step === 'face') {
      startCamera();
    }
    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [step]);

  const handleFaceCheck = async () => {
    if (!videoRef.current || !modelsLoaded || processing) return;
    setProcessing(true);
    setError(null);
    setStatusMessage('മുഖം പരിശോധിക്കുന്നു...');

    try {
      const detection = await faceapi
        .detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions({ inputSize: 160, scoreThreshold: 0.45 }))
        .withFaceLandmarks(true)
        .withFaceDescriptor()
        .withAgeAndGender();

      if (!detection) {
        setError('മുഖം വ്യക്തമായി കാണുന്നില്ല. നല്ല വെളിച്ചമുള്ള സ്ഥലത്ത് നിന്ന് വീണ്ടും ശ്രമിക്കുക.');
        setProcessing(false);
        return;
      }

      const detectedGender = detection.gender === 'female' ? 'woman' : 'man';
      if (detectedGender !== expectedGender && detection.genderProbability > 0.75) {
        setError(
          expectedGender === 'woman'
            ? 'നിങ്ങൾ Woman എന്നാണ് തിരഞ്ഞെടുത്തത്, പക്ഷേ മുഖം പൊരുത്തപ്പെടുന്നില്ല.'
            : 'നിങ്ങൾ Man എന്നാണ് തിരഞ്ഞെടുത്തത്, പക്ഷേ മുഖം പൊരുത്തപ്പെടുന്നില്ല.'
        );
        setProcessing(false);
        return;
      }

      const currentDescriptor = Array.from(detection.descriptor);

      if (supabase) {
        const { data: existingFaces } = await supabase
          .from('verified_faces')
          .select('user_id, face_descriptor');

        if (existingFaces && existingFaces.length > 0) {
          for (const record of existingFaces) {
            if (userId && record.user_id === userId) continue;
            const savedDescriptor = new Float32Array(record.face_descriptor);
            const distance = faceapi.euclideanDistance(detection.descriptor, savedDescriptor);
            if (distance < 0.45) {
              const msg = "ഈ മുഖം ഉപയോഗിച്ച് മറ്റൊരു അക്കൗണ്ട് നിലവിലുണ്ട്. ഒരാൾക്ക് ഒരു അക്കൗണ്ട് മാത്രമേ അനുവദിക്കൂ.";
              setError(msg);
              setProcessing(false);
              setTimeout(async () => {
                alert(msg);
                try {
                  localStorage.removeItem("thanal_last_profile");
                  if (userId) localStorage.removeItem(`thanal_prof_${userId}`);
                } catch {}
                await supabase.auth.signOut();
                window.location.href = "/";
              }, 1200);
              return;
            }
          }
        }
      }

      setFaceDescriptor(currentDescriptor);
      setStep('voice');
      setStatusMessage('ഇനി താഴെ കാണുന്ന നമ്പറുകൾ ഉറക്കെ വായിക്കുക');
    } catch (err) {
      console.error(err);
      setError('പരിശോധനയ്ക്കിടെ പിശക് സംഭവിച്ചു. വീണ്ടും ശ്രമിക്കുക.');
    } finally {
      setProcessing(false);
    }
  };

  const handleVoiceVerification = async () => {
    if (isRecording) return;
    setError(null);
    setIsRecording(true);
    setRecordProgress(0);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const audioContext = new AudioContext();
      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 2048;
      source.connect(analyser);

      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Float32Array(bufferLength);
      const pitches: number[] = [];

      const interval = setInterval(() => {
        setRecordProgress((prev) => Math.min(prev + 10, 100));
        analyser.getFloatTimeDomainData(dataArray);

        let rms = 0;
        for (let i = 0; i < bufferLength; i++) {
          rms += dataArray[i] * dataArray[i];
        }
        rms = Math.sqrt(rms / bufferLength);

        if (rms > 0.02) {
          let bestOffset = -1;
          let bestCorrelation = 0;
          for (let offset = 80; offset < 500; offset++) {
            let correlation = 0;
            for (let i = 0; i < 500; i++) {
              correlation += Math.abs(dataArray[i] - dataArray[i + offset]);
            }
            correlation = 1 - correlation / 500;
            if (correlation > bestCorrelation) {
              bestCorrelation = correlation;
              bestOffset = offset;
            }
          }
          if (bestCorrelation > 0.8 && bestOffset > 0) {
            const pitch = audioContext.sampleRate / bestOffset;
            if (pitch >= 75 && pitch <= 320) {
              pitches.push(pitch);
            }
          }
        }
      }, 350);

      setTimeout(async () => {
        clearInterval(interval);
        stream.getTracks().forEach((track) => track.stop());
        audioContext.close();
        setIsRecording(false);

        if (pitches.length < 3) {
          setError('ശബ്ദം വ്യക്തമായി കേട്ടില്ല. മൈക്കിന് അടുത്ത് നിന്ന് നമ്പറുകൾ ഉറക്കെ വായിക്കുക.');
          setOtpData(generateRandomCode());
          return;
        }

        const avgPitch = pitches.reduce((a, b) => a + b, 0) / pitches.length;
        const isFemaleVoice = avgPitch >= 165;

        if (expectedGender === 'woman' && !isFemaleVoice) {
          setError('ശബ്ദം സ്ത്രീയുടേതായി പൊരുത്തപ്പെടുന്നില്ല. ദയവായി വീണ്ടും ശ്രമിക്കുക.');
          setOtpData(generateRandomCode());
          return;
        }

        if (expectedGender === 'man' && isFemaleVoice) {
          setError('ശബ്ദം പുരുഷന്റേതായി പൊരുത്തപ്പെടുന്നില്ല. ദയവായി വീണ്ടും ശ്രമിക്കുക.');
          setOtpData(generateRandomCode());
          return;
        }

        if (supabase && userId && faceDescriptor) {
          await supabase.from('verified_faces').upsert({
            user_id: userId,
            gender: expectedGender,
            face_descriptor: faceDescriptor,
          });
          await supabase.from('profiles').update({ is_verified: true }).eq('id', userId);
        }

        onVerified({ gender: expectedGender, verified: true });
      }, 3500);
    } catch (err) {
      setIsRecording(false);
      setError('മൈക്രോഫോൺ ഓൺ ചെയ്യാൻ സാധിക്കുന്നില്ല. പെർമിഷൻ നൽകുക.');
    }
  };

  return (
    <div className="flex flex-col items-center gap-4 p-5 bg-white rounded-2xl shadow-md max-w-md mx-auto">
      <h2 className="text-lg font-bold text-gray-800">
        {step === 'face' ? 'ഘട്ടം 1: ലൈവ് മുഖപരിശോധന' : 'ഘട്ടം 2: ഓഡിയോ പരിശോധന'}
      </h2>

      {step === 'face' ? (
        <>
          <div className="relative w-64 h-64 rounded-full overflow-hidden border-4 border-pink-500 bg-black shadow-inner">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover scale-x-[-1]"
            />
          </div>

          <p className="text-xs font-medium text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full">
            നിങ്ങളുടെ യഥാർത്ഥ ഫോട്ടോ എവിടെയും സേവ് ചെയ്യില്ല
          </p>

          <p className="text-sm text-gray-600 text-center">{statusMessage}</p>

          {error && <p className="text-sm text-red-600 text-center font-medium">{error}</p>}

          <button
            type="button"
            onClick={handleFaceCheck}
            disabled={!modelsLoaded || processing}
            className={`w-full py-3 rounded-xl font-semibold text-white transition ${
              modelsLoaded && !processing
                ? 'bg-pink-600 hover:bg-pink-700'
                : 'bg-gray-400 cursor-not-allowed'
            }`}
          >
            {processing ? 'പരിശോധിക്കുന്നു...' : 'മുഖം പരിശോധിക്കുക'}
          </button>
        </>
      ) : (
<div className="flex flex-col items-center gap-4 w-full">
          <div className="bg-pink-50 border border-pink-200 rounded-xl p-4 w-full text-center">
            <p className="text-xs text-gray-500 mb-1">താഴെ കാണുന്ന നമ്പറുകൾ വ്യക്തമായി വായിക്കുക:</p>
            <p className="text-2xl font-bold text-pink-700 tracking-widest my-1">
              {otpData.digits}
            </p>
            <p className="text-sm font-medium text-gray-700">"{otpData.words}"</p>
          </div>

          {isRecording && (
            <div className="w-full bg-gray-200 rounded-full h-2.5">
              <div
                className="bg-pink-600 h-2.5 rounded-full transition-all duration-300"
                style={{ width: `${recordProgress}%` }}
              />
            </div>
          )}

          {error && <p className="text-sm text-red-600 text-center font-medium">{error}</p>}

          <button
            type="button"
            onClick={handleVoiceVerification}
            disabled={isRecording}
            className={`w-full py-3 rounded-xl font-semibold text-white flex items-center justify-center gap-2 ${
              isRecording ? 'bg-red-500 animate-pulse' : 'bg-pink-600 hover:bg-pink-700'
            }`}
          >
            {isRecording ? 'ശബ്ദം കേൾക്കുന്നു... വായിക്കൂ' : '🎤 ബട്ടൺ അമർത്തി വായിക്കുക'}
          </button>
        </div>
      )}
    </div>
  );
};

export default LiveSelfieVerification;