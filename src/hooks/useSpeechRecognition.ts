import { useCallback, useEffect, useRef, useState } from 'react'

interface UseSpeechRecognitionOptions {
  onResult?: (transcript: string, isFinal: boolean) => void
  onError?: (error: string) => void
  lang?: string
}

interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList
  resultIndex: number
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string
  message?: string
}

interface SpeechRecognitionInstance extends EventTarget {
  continuous: boolean
  interimResults: boolean
  lang: string
  start: () => void
  stop: () => void
  abort: () => void
  onresult: ((event: SpeechRecognitionEvent) => void) | null
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null
  onend: (() => void) | null
  onstart: (() => void) | null
}

declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognitionInstance
    webkitSpeechRecognition: new () => SpeechRecognitionInstance
  }
}

const ERROR_MESSAGES: Record<string, string> = {
  'not-allowed': 'Microphone access denied. Allow mic permission in browser settings.',
  'no-speech': 'No speech detected. Try again.',
  'network': 'Network error. Speech recognition needs an internet connection.',
  'aborted': 'Speech recognition was stopped.',
  'audio-capture': 'No microphone found. Connect a mic and try again.',
  'service-not-allowed': 'Speech recognition is not allowed on this page.',
}

function getSpeechRecognitionCtor():
  | (new () => SpeechRecognitionInstance)
  | undefined {
  if (typeof window === 'undefined') return undefined
  return window.SpeechRecognition || window.webkitSpeechRecognition
}

export function useSpeechRecognition(options: UseSpeechRecognitionOptions = {}) {
  const { onResult, onError, lang = 'en-US' } = options
  const [isListening, setIsListening] = useState(false)
  const [isSupported, setIsSupported] = useState(false)
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null)
  const wantsListeningRef = useRef(false)
  const onResultRef = useRef(onResult)
  const onErrorRef = useRef(onError)

  onResultRef.current = onResult
  onErrorRef.current = onError

  useEffect(() => {
    const SpeechRecognition = getSpeechRecognitionCtor()
    setIsSupported(!!SpeechRecognition)

    if (!SpeechRecognition) return

    const recognition = new SpeechRecognition()
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = lang

    recognition.onstart = () => setIsListening(true)

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let transcript = ''
      let isFinal = false

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i]
        transcript += result[0].transcript
        if (result.isFinal) isFinal = true
      }

      const trimmed = transcript.trim()
      if (trimmed) {
        onResultRef.current?.(trimmed, isFinal)
      }
    }

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      const code = event.error || 'unknown'
      if (code === 'aborted' || code === 'no-speech') {
        if (code === 'no-speech' && wantsListeningRef.current) {
          onErrorRef.current?.(ERROR_MESSAGES['no-speech'] ?? code)
        }
        return
      }
      wantsListeningRef.current = false
      setIsListening(false)
      const message = ERROR_MESSAGES[code] ?? `Voice error: ${code}`
      onErrorRef.current?.(message)
    }

    recognition.onend = () => {
      setIsListening(false)
      if (wantsListeningRef.current && recognitionRef.current) {
        try {
          recognitionRef.current.start()
        } catch {
          wantsListeningRef.current = false
        }
      }
    }

    recognitionRef.current = recognition

    return () => {
      wantsListeningRef.current = false
      recognition.abort()
      recognitionRef.current = null
    }
  }, [lang])

  const startListening = useCallback(() => {
    const recognition = recognitionRef.current
    if (!recognition) {
      onErrorRef.current?.(
        'Voice input is not supported in this browser. Try Chrome or Edge.'
      )
      return
    }

    wantsListeningRef.current = true

    try {
      recognition.start()
      setIsListening(true)
    } catch (err) {
      const error = err as Error
      if (error.name === 'InvalidStateError') {
        recognition.stop()
        setTimeout(() => {
          try {
            recognition.start()
            setIsListening(true)
          } catch {
            wantsListeningRef.current = false
            onErrorRef.current?.('Could not start microphone. Try again.')
          }
        }, 120)
      } else {
        wantsListeningRef.current = false
        onErrorRef.current?.('Could not start microphone. Check permissions.')
      }
    }
  }, [])

  const stopListening = useCallback(() => {
    wantsListeningRef.current = false
    recognitionRef.current?.stop()
    setIsListening(false)
  }, [])

  const toggleListening = useCallback(() => {
    if (isListening) stopListening()
    else startListening()
  }, [isListening, startListening, stopListening])

  return {
    isListening,
    isSupported,
    startListening,
    stopListening,
    toggleListening,
  }
}
