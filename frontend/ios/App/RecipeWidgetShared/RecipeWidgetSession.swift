import Foundation
import Security

struct WidgetOwnerSession: Codable, Equatable {
    let accessToken: String
    let refreshToken: String
}

enum WidgetKeychain {
    static let owner = "fridgeboard.mobile.session"
    static let devices = "fridgeboard.mobile.device-tokens"
    private static let service = "fyi.flycn.fridgeboard.ios.widget-session"

    private static func query(_ key: String? = nil) -> [String: Any] {
        var query: [String: Any] = [
            kSecClass as String: kSecClassGenericPassword,
            kSecAttrService as String: service,
            kSecAttrAccessGroup as String: WidgetStore.group
        ]
        if let key { query[kSecAttrAccount as String] = key }
        return query
    }

    static func read(_ key: String) throws -> Data? {
        var query = query(key)
        query[kSecReturnData as String] = true
        query[kSecMatchLimit as String] = kSecMatchLimitOne
        var item: CFTypeRef?
        let status = SecItemCopyMatching(query as CFDictionary, &item)
        if status == errSecItemNotFound { return nil }
        try check(status)
        return item as? Data
    }

    static func write(_ key: String, data: Data) throws {
        let query = query(key)
        let values: [String: Any] = [kSecValueData as String: data,
                                    kSecAttrAccessible as String: kSecAttrAccessibleWhenUnlockedThisDeviceOnly]
        let status = SecItemUpdate(query as CFDictionary, values as CFDictionary)
        if status == errSecItemNotFound {
            try check(SecItemAdd(query.merging(values) { _, new in new } as CFDictionary, nil))
        } else {
            try check(status)
        }
    }

    static func remove(_ key: String? = nil) throws {
        let status = SecItemDelete(query(key) as CFDictionary)
        if status != errSecItemNotFound { try check(status) }
    }

    static func ownerSession() throws -> WidgetOwnerSession? {
        try read(owner).map { try JSONDecoder().decode(WidgetOwnerSession.self, from: $0) }
    }

    static func deviceToken(for fridgeID: String) throws -> String? {
        struct Device: Decodable { let refrigeratorId: String; let token: String }
        guard let data = try read(devices), let entries = try JSONSerialization.jsonObject(with: data) as? [Any] else { return nil }
        // 历史无冰箱 ID 的字符串凭证无法证明属于当前实例。
        return entries.compactMap { item -> Device? in
            guard let object = item as? [String: Any], let data = try? JSONSerialization.data(withJSONObject: object) else { return nil }
            return try? JSONDecoder().decode(Device.self, from: data)
        }.first { $0.refrigeratorId == fridgeID }?.token
    }

    private static func check(_ status: OSStatus) throws {
        if status != errSecSuccess { throw NSError(domain: NSOSStatusErrorDomain, code: Int(status)) }
    }
}
