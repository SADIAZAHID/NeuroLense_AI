import { Camera } from 'lucide-react'
import PlannedFeatureCard from '../components/PlannedFeatureCard'

const BBOX_TOKENS = [
  { name: 'Lilac', hex: '#8B5CF6' },
  { name: 'Sky', hex: '#0EA5E9' },
  { name: 'Coral', hex: '#FB7185' },
  { name: 'Mint', hex: '#10B981' },
]

export default function VisionStudio() {
  return (
    <PlannedFeatureCard
      icon={Camera}
      accent="periwinkle"
      title="Vision Studio"
      phase={2}
      summary="Upload images or stream a live webcam feed to run CPU-optimized Ultralytics YOLO object detection with bounding boxes, labels, confidence scores, and object counts."
      capabilities={[
        'Image upload with file type and size validation',
        'Optional live browser webcam capture',
        'Real YOLO object detection via FastAPI',
        'Annotated bounding boxes, class labels, confidence scores, and counts',
      ]}
      endpoint="POST /api/vision/detect"
      privacyNote="Camera permissions will only be requested after you click Start Camera in Phase 2."
    >
      <div className="rounded-xl border border-borderSoft bg-canvas p-4">
        <div className="text-xs font-semibold uppercase tracking-wider text-inkMuted">
          Detection Bounding Box Palette (Phase 2)
        </div>
        <div className="mt-3 flex flex-wrap gap-2.5">
          {BBOX_TOKENS.map(({ name, hex }) => (
            <div
              key={hex}
              className="inline-flex items-center gap-2 rounded-lg border border-borderSoft bg-surface px-3 py-1.5 text-xs font-medium text-ink"
            >
              <span
                className="h-3 w-3 rounded-sm"
                style={{ backgroundColor: hex }}
                aria-hidden="true"
              />
              {name} <span className="text-inkMuted">{hex}</span>
            </div>
          ))}
        </div>
      </div>
    </PlannedFeatureCard>
  )
}
