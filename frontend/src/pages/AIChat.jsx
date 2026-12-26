import { MessageSquare } from 'lucide-react'
import PlannedFeatureCard from '../components/PlannedFeatureCard'

export default function AIChat() {
  return (
    <PlannedFeatureCard
      icon={MessageSquare}
      accent="lilac"
      title="AI Chat"
      phase={4}
      summary="Context-aware conversational assistant supporting text prompts, optional image attachments, saved threads, and clear loading and error handling."
      capabilities={[
        'Multi-turn chat threads backed by SQLAlchemy & PostgreSQL',
        'Optional image attachments for multimodal queries',
        'Transparent configuration status when cloud API keys are unset',
        'Persistent message history across reloads',
      ]}
      endpoint="POST /api/chat/message"
    />
  )
}
