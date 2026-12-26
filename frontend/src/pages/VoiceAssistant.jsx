import { Mic } from 'lucide-react'
import PlannedFeatureCard from '../components/PlannedFeatureCard'

export default function VoiceAssistant() {
  return (
    <PlannedFeatureCard
      icon={Mic}
      accent="blush"
      title="Voice Assistant"
      phase={5}
      summary="Record microphone audio in the browser, transcribe speech locally using CPU-friendly Whisper, process commands, and read responses aloud with browser SpeechSynthesis."
      capabilities={[
        'On-demand browser microphone recording',
        'Whisper speech-to-text transcription in FastAPI',
        'Spoken replies using Web SpeechSynthesis API',
        'Playback controls for assistant responses',
      ]}
      endpoint="POST /api/speech/transcribe"
      privacyNote="Microphone permissions will only be requested after you click Record in Phase 5."
    />
  )
}
