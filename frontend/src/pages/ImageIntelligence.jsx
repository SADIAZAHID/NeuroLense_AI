import { Eye } from 'lucide-react'
import PlannedFeatureCard from '../components/PlannedFeatureCard'

export default function ImageIntelligence() {
  return (
    <PlannedFeatureCard
      icon={Eye}
      accent="lilac"
      title="Image Intelligence"
      phase={3}
      summary="Ask natural-language questions about uploaded images, generate scene descriptions, and maintain conversational context for follow-up visual questions."
      capabilities={[
        'Image upload paired with natural-language prompts',
        'Scene descriptions and visible object reasoning',
        'Multi-turn visual follow-up questions',
        'Configurable vision-capable LLM provider via backend env vars',
      ]}
      endpoint="POST /api/vision/analyze"
    />
  )
}
