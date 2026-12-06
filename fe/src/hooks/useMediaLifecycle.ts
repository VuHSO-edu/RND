import { useEffect, useRef, useState, useCallback, useMemo } from 'react';

export type SpeechErrorCode =
  | 'UNSUPPORTED'
  | 'PERMISSION_DENIED'
  | 'NO_SPEECH'
  | 'ABORTED'
  | 'NETWORK'
  | 'UNKNOWN';

export interface SpeechLifecycleError {
  code: SpeechErrorCode;
  messageKey: string;
  rawError?: string;
}

interface SpeechRecognitionAlternativeLike {
  readonly transcript: string;
  readonly confidence?: number;
}

interface SpeechRecognitionResultLike {
  readonly length: number;
  readonly isFinal?: boolean;
  readonly [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionResultListLike {
  readonly length: number;
  readonly [index: number]: SpeechRecognitionResultLike;
}

interface SpeechRecognitionEventLike {
  readonly resultIndex: number;
  readonly results: SpeechRecognitionResultListLike;
}

interface SpeechRecognitionErrorEventLike {
  readonly error: string;
  readonly message?: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

interface WindowWithSpeechRecognition extends Window {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
}

function getSpeechRecognitionConstructor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const win = window as WindowWithSpeechRecognition;
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

function mapSpeechError(rawError?: string): SpeechLifecycleError {
  switch (rawError) {
    case 'not-allowed':
    case 'service-not-allowed':
      return {
        code: 'PERMISSION_DENIED',
        messageKey: 'speech.permissionDenied',
        rawError,
      };
    case 'no-speech':
    case 'audio-capture':
      return {
        code: 'NO_SPEECH',
        messageKey: 'speech.noSpeech',
        rawError,
      };
    case 'aborted':
      return {
        code: 'ABORTED',
        messageKey: 'speech.unknown',
        rawError,
      };
    case 'network':
      return {
        code: 'NETWORK',
        messageKey: 'speech.network',
        rawError,
      };
    default:
      return {
        code: 'UNKNOWN',
        messageKey: 'speech.unknown',
        rawError,
      };
  }
}

/**
 * Hook quản lý vòng đời Media để triệt tiêu rò rỉ bộ nhớ (Memory Leaks)
 * Tự động gọi URL.revokeObjectURL() khi thay đổi ảnh và khi component unmount
 */
export function useMediaLifecycle() {
  const activeUrlsRef = useRef<Set<string>>(new Set());

  const createManagedUrl = useCallback((blobOrFile: Blob | File): string => {
    const url = URL.createObjectURL(blobOrFile);
    activeUrlsRef.current.add(url);
    return url;
  }, []);

  const revokeUrl = useCallback((url: string | null | undefined) => {
    if (url && activeUrlsRef.current.has(url)) {
      URL.revokeObjectURL(url);
      activeUrlsRef.current.delete(url);
    }
  }, []);

  const revokeAllUrls = useCallback(() => {
    activeUrlsRef.current.forEach((url) => {
      URL.revokeObjectURL(url);
    });
    activeUrlsRef.current.clear();
  }, []);

  useEffect(() => {
    return () => {
      activeUrlsRef.current.forEach((url) => {
        URL.revokeObjectURL(url);
      });
      activeUrlsRef.current.clear();
    };
  }, []);

  return {
    createManagedUrl,
    revokeUrl,
    revokeAllUrls,
  };
}

/**
 * Hook quản lý vòng đời Web Speech Recognition & Phản hồi Rung cảm ứng (Haptic Feedback)
 * Không dùng window.alert(), trả về lỗi có kiểu tường minh qua callback & state
 */
export function useSpeechLifecycle({
  onResult,
  onError,
  lang = 'vi-VN',
}: {
  onResult: (text: string) => void;
  onError?: (err: SpeechLifecycleError) => void;
  lang?: string;
}) {
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState<SpeechLifecycleError | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const isSupported = useMemo(() => getSpeechRecognitionConstructor() !== null, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const triggerHaptic = useCallback((pattern: number[] = [50, 100, 50]) => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(pattern);
      } catch {
        // Trình duyệt không cấp quyền rung -> bỏ qua an toàn
      }
    }
  }, []);

  const toggleSpeech = useCallback(() => {
    if (isListening) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsListening(false);
      triggerHaptic([40]);
      return;
    }

    const SpeechRecognitionCtor = getSpeechRecognitionConstructor();
    if (!SpeechRecognitionCtor) {
      const unsupportedErr: SpeechLifecycleError = {
        code: 'UNSUPPORTED',
        messageKey: 'speech.unsupported',
      };
      setError(unsupportedErr);
      onError?.(unsupportedErr);
      return;
    }

    try {
      setError(null);
      const recognition = new SpeechRecognitionCtor();
      recognition.lang = lang;
      recognition.continuous = true;
      recognition.interimResults = true;

      recognition.onstart = () => {
        setIsListening(true);
        triggerHaptic([50, 100, 50]);
      };

      recognition.onresult = (event: SpeechRecognitionEventLike) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          if (result && result.length > 0 && result[0]) {
            transcript += result[0].transcript;
          }
        }
        if (transcript.trim()) {
          onResult(transcript);
        }
      };

      recognition.onerror = (errEvent: SpeechRecognitionErrorEventLike) => {
        const mapped = mapSpeechError(errEvent.error);
        setIsListening(false);
        setError(mapped);
        onError?.(mapped);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err: unknown) {
      const rawError = err instanceof Error ? err.message : undefined;
      const unknownErr: SpeechLifecycleError = {
        code: 'UNKNOWN',
        messageKey: 'speech.unknown',
        rawError,
      };
      setIsListening(false);
      setError(unknownErr);
      onError?.(unknownErr);
    }
  }, [isListening, lang, onResult, onError, triggerHaptic]);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // Bỏ qua lỗi stop khi đã đóng
        }
        recognitionRef.current = null;
      }
    };
  }, []);

  return {
    isSupported,
    isListening,
    error,
    clearError,
    toggleSpeech,
    triggerHaptic,
  };
}

/**
 * Hook tự động lưu Bản nháp (Auto-Save Draft) vào LocalStorage
 */
export function useFormDraft<T extends object>(draftKey: string, initialValues: T) {
  const [data, setData] = useState<T>(() => {
    try {
      const saved = localStorage.getItem(`draft_${draftKey}`);
      if (saved) {
        return { ...initialValues, ...(JSON.parse(saved) as Partial<T>) };
      }
    } catch {
      // Bỏ qua nếu lỗi parse JSON
    }
    return initialValues;
  });

  const [hasDraft, setHasDraft] = useState<boolean>(() => {
    return !!localStorage.getItem(`draft_${draftKey}`);
  });

  const saveDraft = useCallback(
    (newData: Partial<T>) => {
      setData((prev) => {
        const merged = { ...prev, ...newData };
        try {
          localStorage.setItem(`draft_${draftKey}`, JSON.stringify(merged));
          setHasDraft(true);
        } catch (err: unknown) {
          console.error('Failed to persist draft:', err);
        }
        return merged;
      });
    },
    [draftKey]
  );

  const clearDraft = useCallback(() => {
    try {
      localStorage.removeItem(`draft_${draftKey}`);
      setHasDraft(false);
    } catch (err: unknown) {
      console.error('Failed to clear draft:', err);
    }
  }, [draftKey]);

  return {
    data,
    saveDraft,
    clearDraft,
    hasDraft,
  };
}
