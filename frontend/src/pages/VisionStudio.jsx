import { useCallback, useEffect, useRef, useState } from 'react'
import {
  AlertCircle,
  Camera,
  CameraOff,
  Cpu,
  Download,
  Image as ImageIcon,
  Layers,
  Loader2,
  RefreshCw,
  Scan,
  ShieldCheck,
  SlidersHorizontal,
  Timer,
  UploadCloud,
  X,
} from 'lucide-react'
import StatusBadge from '../components/StatusBadge'
import { detectObjects, fetchVisionStatus } from '../services/api'

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_SIZE_MB = 25

function drawOverlayBoxes(canvas, detections, sourceWidth, sourceHeight) {
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  canvas.width = sourceWidth
  canvas.height = sourceHeight
  ctx.clearRect(0, 0, sourceWidth, sourceHeight)

  for (const det of detections || []) {
    const { x1, y1, x2, y2 } = det.bbox
    const boxW = Math.max(0, x2 - x1)
    const boxH = Math.max(0, y2 - y1)
    const color = det.color || '#8B5CF6'

    ctx.strokeStyle = color
    ctx.lineWidth = Math.max(2, Math.round(sourceWidth / 280))
    ctx.strokeRect(x1, y1, boxW, boxH)

    const label = `${det.label} ${Math.round(det.confidence * 100)}%`
    const fontSize = Math.max(12, Math.round(sourceWidth / 44))
    ctx.font = `600 ${fontSize}px Inter, system-ui, sans-serif`
    const textMetrics = ctx.measureText(label)
    const padX = 6
    const pillH = fontSize + 8
    const pillW = textMetrics.width + padX * 2
    const pillY = y1 - pillH >= 0 ? y1 - pillH : y1

    ctx.fillStyle = color
    ctx.fillRect(x1, pillY, Math.min(pillW, sourceWidth - x1), pillH)
    ctx.fillStyle = '#FFFFFF'
    ctx.fillText(label, x1 + padX, pillY + fontSize + 1)
  }
}

export default function VisionStudio() {
  const [mode, setMode] = useState('upload') // 'upload' | 'webcam'
  const [visionStatus, setVisionStatus] = useState(null)
  const [statusLoading, setStatusLoading] = useState(true)

  // Shared detection controls & results
  const [confidence, setConfidence] = useState(0.25)
  const [result, setResult] = useState(null)
  const [detecting, setDetecting] = useState(false)
  const [error, setError] = useState(null)

  // Image upload state
  const [selectedFile, setSelectedFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState(null)
  const [showAnnotated, setShowAnnotated] = useState(true)
  const [dragActive, setDragActive] = useState(false)
  const fileInputRef = useRef(null)

  // Webcam state
  const [cameraActive, setCameraActive] = useState(false)
  const [cameraStarting, setCameraStarting] = useState(false)
  const [liveDetecting, setLiveDetecting] = useState(false)
  const [cameraError, setCameraError] = useState(null)
  const videoRef = useRef(null)
  const overlayCanvasRef = useRef(null)
  const captureCanvasRef = useRef(null)
  const streamRef = useRef(null)
  const liveLoopRef = useRef(false)
  const requestInFlightRef = useRef(false)
  const confidenceRef = useRef(confidence)

  useEffect(() => {
    confidenceRef.current = confidence
  }, [confidence])

  const loadVisionStatus = useCallback(async () => {
    setStatusLoading(true)
    try {
      const data = await fetchVisionStatus()
      setVisionStatus(data)
    } catch {
      setVisionStatus(null)
    } finally {
      setStatusLoading(false)
    }
  }, [])

  useEffect(() => {
    loadVisionStatus()
  }, [loadVisionStatus])

  // Clean up preview blob URL on change/unmount
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  const stopCamera = useCallback(() => {
    liveLoopRef.current = false
    setLiveDetecting(false)
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
    if (overlayCanvasRef.current) {
      const ctx = overlayCanvasRef.current.getContext('2d')
      ctx?.clearRect(0, 0, overlayCanvasRef.current.width, overlayCanvasRef.current.height)
    }
    setCameraActive(false)
  }, [])

  // Always stop webcam on unmount
  useEffect(() => {
    return () => stopCamera()
  }, [stopCamera])

  const handleModeChange = (nextMode) => {
    if (nextMode === mode) return
    if (nextMode === 'upload') {
      stopCamera()
    }
    setError(null)
    setCameraError(null)
    setResult(null)
    setMode(nextMode)
  }

  const acceptFile = (file) => {
    setError(null)
    if (!file) return

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('Unsupported file format. Please upload a JPG, PNG, or WEBP image.')
      return
    }
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      setError(`File is too large. Maximum allowed size is ${MAX_SIZE_MB} MB.`)
      return
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setSelectedFile(file)
    setPreviewUrl(URL.createObjectURL(file))
    setResult(null)
    setShowAnnotated(true)
  }

  const handleDrop = (event) => {
    event.preventDefault()
    setDragActive(false)
    const file = event.dataTransfer.files?.[0]
    acceptFile(file)
  }

  const clearUpload = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setSelectedFile(null)
    setPreviewUrl(null)
    setResult(null)
    setError(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const runImageDetection = async () => {
    if (!selectedFile) return
    setDetecting(true)
    setError(null)
    try {
      const data = await detectObjects(selectedFile, {
        confidence,
        includeAnnotated: true,
      })
      setResult(data)
      setShowAnnotated(true)
      loadVisionStatus()
    } catch (err) {
      const detail =
        err.response?.data?.detail ||
        (err.code === 'ECONNABORTED'
          ? 'Detection request timed out. The first run may still be downloading yolov8n.pt weights—try again shortly.'
          : 'Failed to run object detection. Verify the FastAPI backend is running.')
      setError(detail)
    } finally {
      setDetecting(false)
    }
  }

  const downloadAnnotated = () => {
    if (!result?.annotated_image_base64) return
    const link = document.createElement('a')
    link.href = result.annotated_image_base64
    link.download = `neurolens-detected-${Date.now()}.jpg`
    link.click()
  }

  const startCamera = async () => {
    setCameraError(null)
    setError(null)
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('Your browser does not support webcam access (getUserMedia unavailable).')
      return
    }
    setCameraStarting(true)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'environment' },
        audio: false,
      })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
      }
      setCameraActive(true)
    } catch (err) {
      setCameraError(
        err.name === 'NotAllowedError'
          ? 'Camera permission was denied. Allow camera access in your browser settings to use live detection.'
          : `Unable to start camera: ${err.message}`
      )
    } finally {
      setCameraStarting(false)
    }
  }

  const captureAndDetectFrame = useCallback(
    async ({ includeAnnotated = false } = {}) => {
      const video = videoRef.current
      if (!video || video.readyState < 2 || requestInFlightRef.current) return false

      const maxDim = 640
      const scale = Math.min(1, maxDim / Math.max(video.videoWidth, video.videoHeight))
      const w = Math.max(1, Math.round(video.videoWidth * scale))
      const h = Math.max(1, Math.round(video.videoHeight * scale))

      const canvas = captureCanvasRef.current || document.createElement('canvas')
      captureCanvasRef.current = canvas
      canvas.width = w
      canvas.height = h
      const ctx = canvas.getContext('2d')
      if (!ctx) return false
      ctx.drawImage(video, 0, 0, w, h)

      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.8))
      if (!blob) return false

      requestInFlightRef.current = true
      try {
        const frameFile = new File([blob], 'webcam-frame.jpg', { type: 'image/jpeg' })
        const data = await detectObjects(frameFile, {
          confidence: confidenceRef.current,
          includeAnnotated,
        })
        setResult(data)
        setError(null)
        drawOverlayBoxes(overlayCanvasRef.current, data.detections, data.image.width, data.image.height)
        return true
      } catch (err) {
        const detail =
          err.response?.data?.detail || 'Webcam frame detection failed. Check the backend server.'
        setError(detail)
        return false
      } finally {
        requestInFlightRef.current = false
      }
    },
    []
  )

  const handleSnapshotDetect = async () => {
    setDetecting(true)
    await captureAndDetectFrame({ includeAnnotated: false })
    setDetecting(false)
    loadVisionStatus()
  }

  const toggleLiveDetection = () => {
    if (liveDetecting) {
      liveLoopRef.current = false
      setLiveDetecting(false)
      return
    }
    liveLoopRef.current = true
    setLiveDetecting(true)

    const runLoop = async () => {
      while (liveLoopRef.current) {
        const ok = await captureAndDetectFrame({ includeAnnotated: false })
        if (!ok) {
          liveLoopRef.current = false
          setLiveDetecting(false)
          break
        }
        // Small breathing room so CPU stays responsive
        await new Promise((resolve) => setTimeout(resolve, 250))
      }
    }
    runLoop()
  }

  const countEntries = result?.object_counts ? Object.entries(result.object_counts) : []
  const modelStatusBadge = statusLoading
    ? { status: 'loading', label: 'Checking YOLO...' }
    : visionStatus?.status === 'ready'
      ? { status: 'ready', label: `Model Loaded (${visionStatus.model_name})` }
      : visionStatus?.status === 'not_loaded'
        ? { status: 'planned', label: `Ready to Load (${visionStatus.model_name})` }
        : { status: 'unavailable', label: 'YOLO Unavailable' }

  const activePreviewSrc =
    result && showAnnotated && result.annotated_image_base64
      ? result.annotated_image_base64
      : previewUrl

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      {/* Top bar: Mode toggle + live YOLO status */}
      <div className="neurolens-card flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex rounded-xl border border-borderSoft bg-canvas p-1">
          <button
            type="button"
            onClick={() => handleModeChange('upload')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
              mode === 'upload'
                ? 'bg-surface text-lilac shadow-sm ring-1 ring-lilac/15'
                : 'text-inkMuted hover:text-ink'
            }`}
          >
            <ImageIcon className="h-4 w-4" />
            Image Upload
          </button>
          <button
            type="button"
            onClick={() => handleModeChange('webcam')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
              mode === 'webcam'
                ? 'bg-surface text-lilac shadow-sm ring-1 ring-lilac/15'
                : 'text-inkMuted hover:text-ink'
            }`}
          >
            <Camera className="h-4 w-4" />
            Live Webcam
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <StatusBadge status={modelStatusBadge.status} label={modelStatusBadge.label} />
          <span className="inline-flex items-center gap-1 rounded-full border border-borderSoft bg-canvas px-2.5 py-0.5 text-xs font-medium text-inkMuted">
            <Cpu className="h-3.5 w-3.5 text-periwinkle" />
            CPU Inference
          </span>
          <button
            type="button"
            onClick={loadVisionStatus}
            disabled={statusLoading}
            title="Refresh YOLO status"
            className="rounded-lg border border-borderSoft bg-surface p-1.5 text-inkMuted hover:bg-surfaceSoft hover:text-lilac disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${statusLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Honest unavailable warning if ML deps failed to install */}
      {!statusLoading && visionStatus && !visionStatus.dependencies_installed ? (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
          <div>
            <div className="font-semibold">YOLO Dependencies Not Installed</div>
            <p className="mt-0.5 text-xs text-amber-900">{visionStatus.detail}</p>
          </div>
        </div>
      ) : null}

      {/* Main 2-column workspace */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left: Input canvas + controls */}
        <div className="space-y-4 lg:col-span-2">
          <div className="neurolens-card overflow-hidden p-5">
            {mode === 'upload' ? (
              <div className="space-y-4">
                {!previewUrl ? (
                  <div
                    onDragOver={(e) => {
                      e.preventDefault()
                      setDragActive(true)
                    }}
                    onDragLeave={() => setDragActive(false)}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click()
                    }}
                    className={`flex min-h-[340px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition ${
                      dragActive
                        ? 'border-lilac bg-surfaceSoft'
                        : 'border-borderSoft bg-canvas/70 hover:border-periwinkle hover:bg-surfaceSoft/60'
                    }`}
                  >
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-indigo-200 bg-indigo-50 text-periwinkle">
                      <UploadCloud className="h-7 w-7" />
                    </div>
                    <h3 className="mt-4 text-base font-semibold text-ink">
                      Drop an image here, or click to browse
                    </h3>
                    <p className="mt-1.5 max-w-sm text-xs text-inkMuted">
                      Supports JPG, PNG, and WEBP up to {MAX_SIZE_MB} MB. Processed locally via
                      FastAPI & Ultralytics YOLO.
                    </p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => acceptFile(e.target.files?.[0])}
                    />
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="relative flex min-h-[340px] items-center justify-center overflow-hidden rounded-2xl border border-borderSoft bg-canvas p-2">
                      <img
                        src={activePreviewSrc}
                        alt={
                          result && showAnnotated
                            ? 'YOLO annotated detection output'
                            : 'Uploaded image preview'
                        }
                        className="max-h-[380px] w-auto rounded-xl object-contain"
                      />
                      {detecting ? (
                        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-white/80 backdrop-blur-sm">
                          <Loader2 className="h-8 w-8 animate-spin text-lilac" />
                          <span className="text-sm font-semibold text-ink">
                            Running YOLO detection on CPU...
                          </span>
                          <span className="text-xs text-inkMuted">
                            First run may take a moment to load yolov8n.pt weights.
                          </span>
                        </div>
                      ) : null}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        {result ? (
                          <div className="inline-flex rounded-lg border border-borderSoft bg-canvas p-0.5 text-xs font-medium">
                            <button
                              type="button"
                              onClick={() => setShowAnnotated(true)}
                              className={`rounded-md px-2.5 py-1 transition ${
                                showAnnotated ? 'bg-surface text-lilac shadow-sm' : 'text-inkMuted'
                              }`}
                            >
                              Annotated
                            </button>
                            <button
                              type="button"
                              onClick={() => setShowAnnotated(false)}
                              className={`rounded-md px-2.5 py-1 transition ${
                                !showAnnotated ? 'bg-surface text-lilac shadow-sm' : 'text-inkMuted'
                              }`}
                            >
                              Original
                            </button>
                          </div>
                        ) : null}
                        <span className="truncate text-xs text-inkMuted">
                          {selectedFile?.name} (
                          {selectedFile ? (selectedFile.size / 1024).toFixed(0) : 0} KB)
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        {result?.annotated_image_base64 ? (
                          <button
                            type="button"
                            onClick={downloadAnnotated}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-borderSoft bg-surface px-3 py-1.5 text-xs font-medium text-ink hover:bg-surfaceSoft hover:text-lilac"
                          >
                            <Download className="h-3.5 w-3.5" />
                            Save Output
                          </button>
                        ) : null}
                        <button
                          type="button"
                          onClick={clearUpload}
                          className="inline-flex items-center gap-1 rounded-lg border border-borderSoft bg-surface px-2.5 py-1.5 text-xs font-medium text-inkMuted hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
                        >
                          <X className="h-3.5 w-3.5" />
                          Clear
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="relative flex min-h-[340px] items-center justify-center overflow-hidden rounded-2xl border border-borderSoft bg-canvas">
                  <video
                    ref={videoRef}
                    playsInline
                    muted
                    className={`max-h-[380px] w-full object-contain ${
                      cameraActive ? 'block' : 'hidden'
                    }`}
                  />
                  <canvas
                    ref={overlayCanvasRef}
                    className={`pointer-events-none absolute inset-0 h-full w-full object-contain ${
                      cameraActive ? 'block' : 'hidden'
                    }`}
                  />
                  {!cameraActive ? (
                    <div className="flex flex-col items-center justify-center p-8 text-center">
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-indigo-200 bg-indigo-50 text-periwinkle">
                        <Camera className="h-7 w-7" />
                      </div>
                      <h3 className="mt-4 text-base font-semibold text-ink">
                        Webcam is currently off
                      </h3>
                      <p className="mt-1.5 max-w-sm text-xs text-inkMuted">
                        Camera permission is only requested after you click{' '}
                        <strong>Start Camera</strong>. Frames are sent to your local FastAPI backend
                        for CPU YOLO detection and are not stored.
                      </p>
                      <button
                        type="button"
                        onClick={startCamera}
                        disabled={cameraStarting}
                        className="neurolens-gradient mt-5 inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-lilacGlow transition hover:brightness-105 disabled:opacity-60"
                      >
                        {cameraStarting ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Camera className="h-4 w-4" />
                        )}
                        {cameraStarting ? 'Starting Camera...' : 'Start Camera'}
                      </button>
                    </div>
                  ) : null}
                </div>

                {cameraError ? (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs text-rose-900"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" />
                    <span>{cameraError}</span>
                  </div>
                ) : null}

                {cameraActive ? (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={toggleLiveDetection}
                        className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                          liveDetecting
                            ? 'border border-amber-300 bg-amber-100 text-amber-900'
                            : 'neurolens-gradient text-white shadow-lilacGlow'
                        }`}
                      >
                        {liveDetecting ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Scan className="h-3.5 w-3.5" />
                        )}
                        {liveDetecting ? 'Stop Live Detection' : 'Start Live Detection'}
                      </button>
                      <button
                        type="button"
                        onClick={handleSnapshotDetect}
                        disabled={detecting || liveDetecting}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-borderSoft bg-surface px-3.5 py-2 text-xs font-semibold text-ink hover:bg-surfaceSoft hover:text-lilac disabled:opacity-50"
                      >
                        <Scan className="h-3.5 w-3.5" />
                        Detect Frame
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={stopCamera}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-800 hover:bg-rose-100"
                    >
                      <CameraOff className="h-3.5 w-3.5" />
                      Stop Camera
                    </button>
                  </div>
                ) : null}
              </div>
            )}

            {/* Shared controls bar */}
            <div className="mt-5 flex flex-col gap-4 border-t border-borderSoft pt-4 sm:flex-row sm:items-center sm:justify-between">
              <label className="flex flex-1 flex-col gap-1.5 text-xs">
                <span className="flex items-center justify-between font-semibold text-ink">
                  <span className="inline-flex items-center gap-1.5">
                    <SlidersHorizontal className="h-3.5 w-3.5 text-lilac" />
                    Confidence Threshold
                  </span>
                  <span className="rounded bg-surfaceSoft px-1.5 py-0.5 text-lilac">
                    {Math.round(confidence * 100)}%
                  </span>
                </span>
                <input
                  type="range"
                  min="0.05"
                  max="0.95"
                  step="0.05"
                  value={confidence}
                  onChange={(e) => setConfidence(parseFloat(e.target.value))}
                  className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-surfaceSoft accent-violet-700"
                />
              </label>

              {mode === 'upload' ? (
                <button
                  type="button"
                  onClick={runImageDetection}
                  disabled={!selectedFile || detecting}
                  className="neurolens-gradient inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-lilacGlow transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {detecting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Scan className="h-4 w-4" />
                  )}
                  {detecting ? 'Detecting...' : 'Detect Objects'}
                </button>
              ) : null}
            </div>
          </div>

          {error ? (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-2xl border border-rose-300 bg-rose-50 p-4 text-sm text-rose-900"
            >
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-700" />
              <div>
                <div className="font-semibold">Detection Error</div>
                <p className="mt-0.5 text-xs text-rose-800">{error}</p>
              </div>
            </div>
          ) : null}

          <div className="flex items-center gap-2 px-1 text-xs text-inkMuted">
            <ShieldCheck className="h-4 w-4 shrink-0 text-periwinkle" />
            All inference runs on your local FastAPI backend — no images leave your machine and no
            mock detections are generated.
          </div>
        </div>

        {/* Right: Structured results */}
        <div className="space-y-4">
          <div className="neurolens-card p-5">
            <div className="border-b border-borderSoft pb-3">
              <h2 className="text-sm font-semibold text-ink">Detection Summary</h2>
              <p className="text-xs text-inkMuted">
                {result
                  ? `${result.model_name} • ${result.image.width}×${result.image.height}px`
                  : 'Waiting for image or webcam frame'}
              </p>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-borderSoft bg-canvas p-3">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-inkMuted">
                  <Layers className="h-3.5 w-3.5 text-lilac" />
                  Total Objects
                </div>
                <div className="mt-1 whitespace-nowrap text-xl font-bold tabular-nums text-ink">
                  {result ? result.total_objects : '—'}
                </div>
              </div>
              <div className="rounded-xl border border-borderSoft bg-canvas p-3">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-inkMuted">
                  <Timer className="h-3.5 w-3.5 text-periwinkle" />
                  Inference Time
                </div>
                <div className="mt-1 whitespace-nowrap text-xl font-bold tabular-nums text-ink">
                  {result
                    ? result.inference_time_ms >= 1000
                      ? `${(result.inference_time_ms / 1000).toFixed(2)}s`
                      : `${Math.round(result.inference_time_ms)}ms`
                    : '—'}
                </div>
              </div>
            </div>

            {/* Object counts */}
            <div className="mt-5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-inkMuted">
                Object Counts
              </h3>
              {countEntries.length === 0 ? (
                <p className="mt-2 text-xs text-inkMuted">
                  {result
                    ? 'No objects detected above the current confidence threshold. Try lowering the slider.'
                    : 'Counts appear here after running real YOLO detection.'}
                </p>
              ) : (
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {countEntries.map(([label, count]) => {
                    const sampleDet = result.detections.find((d) => d.label === label)
                    const dotColor = sampleDet?.color || '#8B5CF6'
                    return (
                      <span
                        key={label}
                        className="inline-flex items-center gap-1.5 rounded-full border border-borderSoft bg-surface px-3 py-1 text-xs font-semibold text-ink shadow-sm"
                      >
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: dotColor }}
                        />
                        <span className="capitalize">{label}</span>
                        <span className="rounded-full bg-surfaceSoft px-1.5 py-0.2 text-[11px] font-bold text-lilac">
                          {count}
                        </span>
                      </span>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Individual detections list */}
            <div className="mt-5 border-t border-borderSoft pt-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-inkMuted">
                Detected Objects
              </h3>
              {!result ? (
                <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-borderSoft bg-canvas py-8 text-center">
                  <Scan className="h-6 w-6 text-periwinkle" />
                  <p className="mt-2 text-xs font-medium text-inkMuted">No detections yet</p>
                </div>
              ) : result.detections.length === 0 ? (
                <div className="mt-3 rounded-xl border border-borderSoft bg-canvas p-4 text-center text-xs text-inkMuted">
                  0 objects detected at {Math.round(result.confidence_threshold * 100)}% confidence.
                </div>
              ) : (
                <div className="mt-3 max-h-[340px] space-y-2.5 overflow-y-auto pr-1">
                  {result.detections.map((det, idx) => (
                    <div
                      key={`${det.label}-${idx}`}
                      className="rounded-xl border border-borderSoft bg-canvas p-3"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-2 font-semibold capitalize text-ink">
                          <span
                            className="h-2.5 w-2.5 rounded-sm"
                            style={{ backgroundColor: det.color }}
                          />
                          {det.label}
                        </span>
                        <span className="font-bold text-ink">
                          {(det.confidence * 100).toFixed(1)}%
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surfaceSoft">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${Math.round(det.confidence * 100)}%`,
                            backgroundColor: det.color,
                          }}
                        />
                      </div>
                      <div className="mt-1.5 text-[10px] text-inkMuted">
                        Box: ({det.bbox.x1}, {det.bbox.y1}) → ({det.bbox.x2}, {det.bbox.y2})
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
