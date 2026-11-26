import { Capacitor } from "@capacitor/core";
import { TextToSpeech } from "@capacitor-community/text-to-speech";
import { sarvamService } from "./sarvamService";
import { SupportedLanguage, getLanguageOption } from "../types/language";

export interface SpeakOptions {
  language: SupportedLanguage;
  gender?: "male" | "female";
  speaker?: string;
  pitch?: number;
  rate?: number;
  cacheKey?: string;
  onStart?: () => void;
  onEnd?: () => void;
  onFallback?: (reason: string) => void;
}

function cleanTextForSpeech(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, "")
    .replace(/[*_`#>-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function speakWithWebSpeech(
  text: string,
  options: SpeakOptions,
): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window) || !window.speechSynthesis) {
      options.onEnd?.();
      resolve();
      return;
    }

    const synth = window.speechSynthesis;
    synth.cancel();

    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      clearTimeout(safetyTimer);
      options.onEnd?.();
      resolve();
    };

    // Safety timeout in case the browser/OS has no TTS voices and never fires onend
    const safetyTimer = setTimeout(finish, Math.min(25000, Math.max(4000, text.length * 85)));

    setTimeout(() => {
      try {
        synth.resume();
        const utterance = new SpeechSynthesisUtterance(text);
        const voices = synth.getVoices();
        const langOpt = getLanguageOption(options.language);
        utterance.lang = options.language === "en" ? "en-US" : langOpt.bcp47;

        if (voices.length > 0) {
          const isFemale = options.gender !== "male";
          const langPrefix = utterance.lang.split("-")[0].toLowerCase();
          const matchingLangVoices = voices.filter((v) =>
            v.lang.toLowerCase().startsWith(langPrefix),
          );
          const pool = matchingLangVoices.length > 0 ? matchingLangVoices : voices;

          const preferred = pool.find((v) => {
            const name = v.name.toLowerCase();
            return isFemale
              ? name.includes("female") || name.includes("zira") || name.includes("samantha") || name.includes("priya")
              : name.includes("male") || name.includes("david") || name.includes("alex") || name.includes("daniel");
          });

          utterance.voice = preferred || pool[0];
        }

        utterance.pitch = options.pitch ?? (options.gender === "male" ? 0.85 : 1.1);
        utterance.rate = options.rate ?? 1.0;
        utterance.onend = finish;
        utterance.onerror = finish;

        synth.speak(utterance);
      } catch {
        finish();
      }
    }, 60);
  });
}

export async function stopAllSpeech(): Promise<void> {
  sarvamService.stopAudio();
  try {
    await TextToSpeech.stop();
  } catch {
    // Ignore when not supported
  }
  if (typeof window !== "undefined" && "speechSynthesis" in window && window.speechSynthesis) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }
}

export async function speakText(rawText: string, options: SpeakOptions): Promise<void> {
  const text = cleanTextForSpeech(rawText);
  if (!text) {
    options.onEnd?.();
    return;
  }

  await stopAllSpeech();

  // Native mobile path for English uses Capacitor native TTS
  if (Capacitor.isNativePlatform() && options.language === "en") {
    try {
      options.onStart?.();
      const { voices } = await TextToSpeech.getSupportedVoices();
      const isFemale = options.gender !== "male";
      const voiceIdx = voices.findIndex((v) => {
        const n = v.name.toLowerCase();
        return isFemale
          ? n.includes("female") || n.includes("zira") || n.includes("samantha")
          : n.includes("male") || n.includes("david") || n.includes("alex");
      });

      const opts: any = {
        text,
        lang: "en-US",
        pitch: options.pitch ?? (isFemale ? 1.1 : 0.85),
        rate: options.rate ?? 1.0,
      };
      if (voiceIdx !== -1) opts.voice = voiceIdx;

      await TextToSpeech.speak(opts);
      options.onEnd?.();
      return;
    } catch {
      // Fall through to Sarvam / Web Speech
    }
  }

  // Primary Web TTS path: Sarvam AI TTS (supports en-IN, hi-IN, ta-IN, te-IN, ml-IN)
  let sarvamSucceeded = false;
  await new Promise<void>((resolve) => {
    let resolved = false;
    const done = () => {
      if (resolved) return;
      resolved = true;
      resolve();
    };

    sarvamService
      .speak(text, options.language, {
        gender: options.gender || "female",
        speaker: options.speaker,
        cacheKey: options.cacheKey,
        onStart: () => {
          sarvamSucceeded = true;
          options.onStart?.();
        },
        onEnd: () => {
          if (sarvamSucceeded) {
            options.onEnd?.();
          }
          done();
        },
        onError: (err) => {
          sarvamSucceeded = false;
          console.warn("Sarvam TTS unavailable, falling back to browser speech:", err);
          done();
        },
      })
      .then((audio) => {
        if (!audio) {
          sarvamSucceeded = false;
          done();
        }
      })
      .catch(() => {
        sarvamSucceeded = false;
        done();
      });
  });

  if (sarvamSucceeded) return;

  // Fallback to browser Web Speech API
  options.onFallback?.("Using browser voice fallback.");
  options.onStart?.();
  await speakWithWebSpeech(text, options);
}
