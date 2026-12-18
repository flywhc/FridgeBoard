import AppIntents
import Foundation
import ImageIO
import UniformTypeIdentifiers

@available(iOS 16.0, *)
struct OrderScreenshotIntent: AppIntent {
    static let title: LocalizedStringResource = "识别订单截图"
    static let description = IntentDescription("打开家常食橱并自动上传截图识别订单商品。")
    static let openAppWhenRun = true

    @Parameter(title: "截图", supportedTypeIdentifiers: ["public.image"])
    var screenshot: IntentFile

    @MainActor
    func perform() async throws -> some IntentResult {
        if let url = screenshot.fileURL,
           let size = try? url.resourceValues(forKeys: [.fileSizeKey]).fileSize,
           size > NativeCapabilitiesPlugin.maxImportedImageBytes {
            throw ScreenshotError.tooLarge
        }
        let data = screenshot.data
        guard data.count <= NativeCapabilitiesPlugin.maxImportedImageBytes else {
            throw ScreenshotError.tooLarge
        }
        guard let source = CGImageSourceCreateWithData(data as CFData, nil),
              let identifier = CGImageSourceGetType(source),
              let mediaType = UTType(identifier as String)?.preferredMIMEType,
              ["image/png", "image/jpeg", "image/webp"].contains(mediaType) else {
            throw ScreenshotError.unsupported
        }
        NativeCapabilitiesPlugin.receiveOrderScreenshot(data, mediaType: mediaType)
        return .result()
    }

    private enum ScreenshotError: LocalizedError {
        case tooLarge, unsupported

        var errorDescription: String? {
            switch self {
            case .tooLarge: return "截图超过 10MB，请只截取需要识别的部分。"
            case .unsupported: return "无法读取截图，请使用 PNG、JPEG 或 WebP 图片。"
            }
        }
    }
}
