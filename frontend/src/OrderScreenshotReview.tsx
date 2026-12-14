import { useEffect, useRef } from 'react'
import { RecognitionProgress } from './inventoryRecognitionComponents'
import { NoticeDialog, PageHeader, PageShell } from './sharedUi'

/** 在把外部图片交给服务器前，让用户确认具体截图。 */
export function OrderScreenshotReview({ image, refrigeratorName, pending, status, text, textLength, error, onDismissError, onBack, onPick, onRecognize }: {
  image?: Blob
  refrigeratorName: string
  pending: boolean
  status: string
  text: string
  textLength: number
  error: string
  onDismissError: () => void
  onBack: () => void
  onPick: () => void
  onRecognize: (image: Blob) => void
}) {
  return <PageShell className="p5-flow p6-order" header={<PageHeader title="识别订单" onBack={onBack} right={image && !pending && <button type="button" className="header-button" onClick={onPick} aria-label="更换截图" title="更换截图">更换</button>} />} bodyClassName="p5-scroll p6-order-scroll p6-order-screenshot-body" footer={<footer className="bottom-action-bar">
    <button type="button" className="p6-add-selected-items" disabled={pending} onClick={() => image ? onRecognize(image) : onPick()}>{pending ? status : image ? '识别截图' : '选择截图'}</button>
  </footer>}>
    {pending ? (image && <RecognitionProgress message={status} text={text} textLength={textLength} />) : <>
      <div className="p6-order-intro"><p>目标冰箱：{refrigeratorName}</p></div>
      {image && <ScreenshotPreview image={image} />}
    </>}
    {error && <NoticeDialog title="暂时无法识别订单" message={error} onClose={onDismissError} />}
  </PageShell>
}

function ScreenshotPreview({ image }: { image: Blob }) {
  const imageRef = useRef<HTMLImageElement>(null)
  useEffect(() => {
    const element = imageRef.current
    if (!element) return
    const url = URL.createObjectURL(image)
    element.src = url
    return () => URL.revokeObjectURL(url)
  }, [image])
  return <img ref={imageRef} className="p6-order-screenshot" alt="待识别的订单截图" />
}
