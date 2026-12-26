import { History as HistoryIcon } from 'lucide-react'
import PlannedFeatureCard from '../components/PlannedFeatureCard'

export default function History() {
  return (
    <PlannedFeatureCard
      icon={HistoryIcon}
      accent="periwinkle"
      title="History"
      phase={7}
      summary="Review previous analyses and conversations persisted in PostgreSQL, complete with timestamps, detail inspection, and delete controls."
      capabilities={[
        'Paginated retrieval of saved analyses and chat threads',
        'Timestamps and structured result summaries',
        'User-controlled deletion of records and stored uploads',
        'Optional JWT-scoped per-user history isolation',
      ]}
      endpoint="GET /api/history & DELETE /api/history/{id}"
    />
  )
}
