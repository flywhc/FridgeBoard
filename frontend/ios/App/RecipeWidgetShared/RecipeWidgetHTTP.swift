import Foundation

struct WidgetHTTPError: Error {
    let status: Int
    let code: String?
}

enum WidgetHTTP {
    static let origin = Bundle.main.object(forInfoDictionaryKey: "FridgeBoardAPIOrigin") as? String
        ?? "https://fridge.flycn.fyi"
    private struct ErrorResponse: Decodable {
        struct Detail: Decodable { let code: String? }
        let detail: Detail?
    }

    private final class NoRedirect: NSObject, URLSessionTaskDelegate, @unchecked Sendable {
        func urlSession(_ session: URLSession, task: URLSessionTask,
                        willPerformHTTPRedirection response: HTTPURLResponse,
                        newRequest request: URLRequest,
                        completionHandler: @escaping (URLRequest?) -> Void) {
            completionHandler(nil)
        }
    }

    private static let session: URLSession = {
        let config = URLSessionConfiguration.ephemeral
        config.httpShouldSetCookies = false
        config.timeoutIntervalForRequest = 8
        config.timeoutIntervalForResource = 10
        return URLSession(configuration: config, delegate: NoRedirect(), delegateQueue: nil)
    }()

    static func send<T: Decodable>(_ type: T.Type, path: String, method: String,
                                    token: String? = nil, body: Data? = nil) async throws -> T {
        guard let url = URL(string: origin + path) else { throw URLError(.badURL) }
        var request = URLRequest(url: url)
        request.httpMethod = method
        request.httpBody = body
        request.setValue("application/json", forHTTPHeaderField: "Accept")
        if body != nil { request.setValue("application/json", forHTTPHeaderField: "Content-Type") }
        if let token { request.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization") }
        let start = Date.now
        var status = 0
        var length = 0
        var contentType = ""
        var stage = "request"
        do {
            let (bytes, response) = try await session.bytes(for: request)
            guard let http = response as? HTTPURLResponse else { throw URLError(.badServerResponse) }
            status = http.statusCode
            contentType = String((http.mimeType ?? "").prefix(80))
            stage = "read"
            var data = Data()
            for try await byte in bytes {
                guard length < 1_048_576 else { throw URLError(.dataLengthExceedsMaximum) }
                data.append(byte)
                length += 1
            }
            stage = "http"
            guard (200..<300).contains(status) else {
                let code = (try? JSONDecoder().decode(ErrorResponse.self, from: data))?.detail?.code
                throw WidgetHTTPError(status: status, code: code)
            }
            stage = "decode"
            return try JSONDecoder().decode(type, from: data)
        } catch {
            let failure = error as NSError
            let operation = path.contains("/auth/") ? "mobile/refresh" : path.hasSuffix("/undo") ? "recipes/undo"
                : path.hasSuffix("/complete") ? "recipes/complete" : "recipes?week_start"
            WidgetStore.logger.error("食谱 API \(method, privacy: .public) \(origin, privacy: .public)/\(operation, privacy: .public) 状态 \(status) 阶段 \(stage, privacy: .public) 类型 \(contentType, privacy: .public) 长度 \(length) 耗时 \(Date.now.timeIntervalSince(start))s 错误 \(failure.domain, privacy: .public)/\(failure.code)")
            throw error
        }
    }

    static func refreshOwner(rejectedToken: String?) async throws -> String? {
        let lock = try await WidgetStore.acquire("owner-refresh")
        defer { close(lock) }
        guard let previous = try WidgetKeychain.ownerSession() else { return nil }
        if let rejectedToken, rejectedToken != previous.accessToken { return previous.accessToken }
        struct Response: Decodable { let access_token: String; let refresh_token: String }
        let body = try JSONEncoder().encode(["refresh_token": previous.refreshToken])
        let response = try await send(Response.self, path: "/api/auth/mobile/refresh", method: "POST", body: body)
        guard !response.access_token.isEmpty, !response.refresh_token.isEmpty else { throw URLError(.cannotDecodeContentData) }
        let next = WidgetOwnerSession(accessToken: response.access_token, refreshToken: response.refresh_token)
        // 会话可能在等待网络时退出或切换。提交结果时在同一把短锁内复核。
        let stateLock = try WidgetStore.acquireNow("owner-session")
        defer { close(stateLock) }
        guard try WidgetKeychain.ownerSession() == previous else { return nil }
        try WidgetKeychain.write(WidgetKeychain.owner, data: JSONEncoder().encode(next))
        return next.accessToken
    }
}
