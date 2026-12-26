import { FileText } from 'lucide-react'
import PlannedFeatureCard from '../components/PlannedFeatureCard'

export default function DocumentLab() {
  return (
    <PlannedFeatureCard
      icon={FileText}
      accent="mint"
      title="Document Lab"
      phase={6}
      summary="Upload PDF files or scanned images, extract embedded PDF text or run PaddleOCR on scans, review extracted text, generate summaries, and ask document questions."
      capabilities={[
        'Secure file upload validation and private storage outside public directories',
        'Embedded PDF text extraction plus PaddleOCR for scanned pages',
        'Clear extraction status reporting and text preview',
        'Document summarization and Q&A powered by configured LLM',
      ]}
      endpoint="POST /api/documents/upload & /api/documents/analyze"
    />
  )
}
