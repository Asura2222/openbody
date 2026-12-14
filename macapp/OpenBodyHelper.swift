import AppKit
import Foundation
import SQLite3

// OpenBody Helper — macOS menu-bar collector.
// Reads the last 14 days from the local health SQLite store and syncs daily
// summaries to the OpenBody ingest endpoint. Raw samples never leave this Mac.

let appVersion = "0.1.0"
let defaultApiUrl = "https://openbody.vercel.app"
let defaultDbPath = NSString(string: "~/Library/Containers/com.noopapp.noop/Data/Library/Application Support/OpenWhoop/whoop.sqlite").expandingTildeInPath

func configFileURL() -> URL {
    let home = FileManager.default.homeDirectoryForCurrentUser
    return home.appendingPathComponent(".config/openbody/config.json")
}

func readConfig() -> [String: Any]? {
    let url = configFileURL()
    guard let data = try? Data(contentsOf: url),
          let json = try? JSONSerialization.jsonObject(with: data) as? [String: Any] else {
        return nil
    }
    return json
}

func writeConfig(_ config: [String: Any]) throws {
    let url = configFileURL()
    let dir = url.deletingLastPathComponent()
    try FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true, attributes: [.posixPermissions: 0o700])
    try FileManager.default.setAttributes([.posixPermissions: 0o700], ofItemAtPath: dir.path)
    let data = try JSONSerialization.data(withJSONObject: config, options: [.prettyPrinted, .sortedKeys])
    let temp = url.appendingPathExtension("tmp")
    try data.write(to: temp, options: [.atomic])
    try FileManager.default.setAttributes([.posixPermissions: 0o600], ofItemAtPath: temp.path)
    _ = try FileManager.default.replaceItemAt(url, withItemAt: temp)
    try FileManager.default.setAttributes([.posixPermissions: 0o600], ofItemAtPath: url.path)
}

func isoNow() -> String {
    ISO8601DateFormatter().string(from: Date())
}

struct SyncError: LocalizedError {
    let message: String
    var errorDescription: String? { message }
}

final class LocalStore {
    let dbPath: String
    let timezone = TimeZone.current.identifier
    private let dayFormatter: DateFormatter
    private let calendar = Calendar.current

    init() {
        self.dbPath = ProcessInfo.processInfo.environment["OPENBODY_LOCAL_DB_PATH"] ?? defaultDbPath
        let formatter = DateFormatter()
        formatter.locale = Locale(identifier: "en_US_POSIX")
        formatter.timeZone = TimeZone.current
        formatter.dateFormat = "yyyy-MM-dd"
        self.dayFormatter = formatter
    }

    private func dayKey(_ date: Date) -> String {
        dayFormatter.string(from: date)
    }

    private func num(_ row: [String: Any], _ key: String) -> Double? {
        if let value = row[key] as? NSNumber { return value.doubleValue }
        return nil
    }

    private func text(_ row: [String: Any], _ key: String) -> String? {
        row[key] as? String
    }

    private func rows(_ db: OpaquePointer, _ sql: String) -> [[String: Any]] {
        var statement: OpaquePointer?
        guard sqlite3_prepare_v2(db, sql, -1, &statement, nil) == SQLITE_OK, let statement else {
            return []
        }
        defer { sqlite3_finalize(statement) }
        var result: [[String: Any]] = []
        while sqlite3_step(statement) == SQLITE_ROW {
            var row: [String: Any] = [:]
            for index in 0..<sqlite3_column_count(statement) {
                let name = String(cString: sqlite3_column_name(statement, index))
                switch sqlite3_column_type(statement, index) {
                case SQLITE_INTEGER:
                    row[name] = Int(sqlite3_column_int64(statement, index))
                case SQLITE_FLOAT:
                    row[name] = sqlite3_column_double(statement, index)
                case SQLITE_TEXT:
                    row[name] = String(cString: sqlite3_column_text(statement, index))
                default:
                    row[name] = NSNull()
                }
            }
            result.append(row)
        }
        return result
    }

    func payload() throws -> [String: Any] {
        guard FileManager.default.fileExists(atPath: dbPath) else {
            throw SyncError(message: "No local health database found at \(dbPath).")
        }
        var db: OpaquePointer?
        guard sqlite3_open_v2(dbPath, &db, SQLITE_OPEN_READONLY, nil) == SQLITE_OK, let db else {
            throw SyncError(message: "Could not open the local health database.")
        }
        defer { sqlite3_close(db) }

        let startOfToday = calendar.startOfDay(for: Date())
        var days: [(date: Date, day: String, start: Int, end: Int)] = []
        for offset in (0..<14).reversed() {
            guard let date = calendar.date(byAdding: .day, value: -offset, to: startOfToday),
                  let next = calendar.date(byAdding: .day, value: 1, to: date) else { continue }
            days.append((date, dayKey(date), Int(date.timeIntervalSince1970), Int(next.timeIntervalSince1970)))
        }
        guard let firstDay = days.first?.day, let lastDay = days.last?.day else {
            return ["daily": [], "sleep": [], "workouts": [], "timezone": timezone]
        }

        let dailyRaw = rows(db, """
            SELECT deviceId, day, totalSleepMin, efficiency, deepMin, remMin, lightMin,
                   restingHr, avgHrv, recovery, strain, spo2Pct, skinTempDevC,
                   respRateBpm, steps, activeKcalEst
            FROM dailyMetric
            WHERE day >= '\(firstDay)' AND day <= '\(lastDay)'
            ORDER BY day ASC;
            """)

        var dailyByDay: [String: [String: Any]] = [:]
        let sortedDaily = dailyRaw.sorted { a, b in
            let rank: (String) -> Int = { id in id == "my-whoop" ? 0 : id == "my-whoop-noop" ? 1 : 2 }
            return rank(text(a, "deviceId") ?? "") < rank(text(b, "deviceId") ?? "")
        }
        for row in sortedDaily {
            guard let day = text(row, "day") else { continue }
            if var existing = dailyByDay[day] {
                for key in ["totalSleepMin", "efficiency", "restingHr", "avgHrv", "recovery", "strain", "spo2Pct", "skinTempDevC", "respRateBpm", "steps", "activeKcalEst"] {
                    if existing[key] is NSNull, let value = row[key], !(value is NSNull) {
                        existing[key] = value
                    }
                }
                dailyByDay[day] = existing
            } else {
                dailyByDay[day] = row
            }
        }

        var daily: [[String: Any]] = []
        for item in days {
            let row = dailyByDay[item.day] ?? [:]
            let hr = rows(db, "SELECT bpm FROM hrSample WHERE ts >= \(item.start) AND ts < \(item.end) ORDER BY bpm ASC;")
            let rr = rows(db, "SELECT ts, rrMs FROM rrInterval WHERE ts >= \(item.start) AND ts < \(item.end) ORDER BY ts ASC;")

            var restingHr = num(row, "restingHr")
            if restingHr == nil, hr.count >= 60 {
                let index = max(0, min(hr.count - 1, Int(Double(hr.count) * 0.05)))
                if let value = num(hr[index], "bpm") { restingHr = value }
            }

            var hrv = num(row, "avgHrv")
            if hrv == nil {
                var diffs: [Double] = []
                var previous: (ts: Int, rr: Double)?
                for sample in rr {
                    guard let ts = num(sample, "ts").map({ Int($0) }), let value = num(sample, "rrMs") else { continue }
                    if value < 300 || value > 2000 {
                        previous = nil
                        continue
                    }
                    if let previous, ts - previous.ts <= 3 {
                        let diff = value - previous.rr
                        diffs.append(diff * diff)
                    }
                    previous = (ts, value)
                }
                if diffs.count >= 50 {
                    let mean = diffs.reduce(0, +) / Double(diffs.count)
                    hrv = sqrt(mean)
                }
            }

            let strainRaw = num(row, "strain")
            let strain = (strainRaw ?? 0) > 0 ? (strainRaw ?? 0) * 0.21 : nil
            let recovery = num(row, "recovery")
            let sleepTotal = num(row, "totalSleepMin")
            let efficiency = num(row, "efficiency")
            let activeKcal = num(row, "activeKcalEst")
            let spo2 = num(row, "spo2Pct")
            let resp = num(row, "respRateBpm")
            let skin = num(row, "skinTempDevC")
            let steps = num(row, "steps")

            let hasAny = (recovery ?? 0) > 0 || (sleepTotal ?? 0) > 0 || restingHr != nil || hrv != nil || strain != nil || activeKcal != nil || spo2 != nil || resp != nil
            if !hasAny { continue }

            daily.append([
                "day": item.day,
                "recovery": (recovery ?? 0) > 0 ? (recovery ?? 0).rounded() as Any : NSNull(),
                "sleepTotalMin": (sleepTotal ?? 0) > 0 ? (sleepTotal ?? 0).rounded() as Any : NSNull(),
                "sleepNeedMin": NSNull(),
                "sleepEfficiency": (efficiency ?? 0) > 0 ? (efficiency ?? 0).rounded() as Any : NSNull(),
                "hrv": (hrv ?? 0) > 0 ? (hrv ?? 0).rounded() as Any : NSNull(),
                "rhr": (restingHr ?? 0) > 0 ? (restingHr ?? 0).rounded() as Any : NSNull(),
                "respRate": resp.map { $0 as Any } ?? NSNull(),
                "spo2": spo2.map { $0 as Any } ?? NSNull(),
                "skinTemp": (skin != nil && abs(skin!) <= 10) ? ((skin! * 100).rounded() / 100) as Any : NSNull(),
                "strain": strain.map { (($0 * 100).rounded() / 100) as Any } ?? NSNull(),
                "stress": NSNull(),
                "resilience": NSNull(),
                "steps": steps.map { Int($0) as Any } ?? NSNull(),
                "activeKcal": activeKcal.map { Int($0.rounded()) as Any } ?? NSNull(),
            ])
        }

        let firstEpoch = days.first?.start ?? 0
        let sleepRaw = rows(db, "SELECT startTs, endTs, efficiency, restingHr, avgHrv, stagesJSON FROM sleepSession WHERE startTs >= \(firstEpoch) ORDER BY startTs ASC;")
        var sleepByNight: [String: [String: Any]] = [:]
        for row in sleepRaw {
            guard let startTs = num(row, "startTs").map({ Int($0) }), let endTs = num(row, "endTs").map({ Int($0) }),
                  let stagesJSON = text(row, "stagesJSON"),
                  let stagesData = stagesJSON.data(using: .utf8),
                  let stages = try? JSONSerialization.jsonObject(with: stagesData) as? [String: Any] else { continue }
            let deep = Int((stages["deep"] as? NSNumber)?.doubleValue ?? 0)
            let light = Int((stages["light"] as? NSNumber)?.doubleValue ?? 0)
            let rem = Int((stages["rem"] as? NSNumber)?.doubleValue ?? 0)
            let awake = Int((stages["awake"] as? NSNumber)?.doubleValue ?? 0)
            let asleep = deep + light + rem
            if asleep <= 0 { continue }
            let night = dayKey(Date(timeIntervalSince1970: TimeInterval(startTs)))
            if let existing = sleepByNight[night], let existingTotal = existing["totalMin"] as? Int, existingTotal >= asleep { continue }
            sleepByNight[night] = [
                "id": "local_sleep_\(startTs)",
                "night": night,
                "start": ISO8601DateFormatter().string(from: Date(timeIntervalSince1970: TimeInterval(startTs))),
                "end": ISO8601DateFormatter().string(from: Date(timeIntervalSince1970: TimeInterval(endTs))),
                "totalMin": asleep,
                "efficiency": num(row, "efficiency").map { Int($0.rounded()) } ?? 0,
                "deepMin": deep,
                "remMin": rem,
                "lightMin": light,
                "awakeMin": awake,
                "rhr": num(row, "restingHr").map { Int($0.rounded()) as Any } ?? NSNull(),
                "hrv": num(row, "avgHrv").map { Int($0.rounded()) as Any } ?? NSNull(),
            ]
        }
        let sleep = sleepByNight.values.sorted { ($0["night"] as? String ?? "") < ($1["night"] as? String ?? "") }

        let workoutRaw = rows(db, "SELECT startTs, endTs, sport, energyKcal, avgHr, maxHr, strain, distanceM FROM workout WHERE startTs >= \(firstEpoch) ORDER BY startTs ASC;")
        var workouts: [[String: Any]] = []
        for row in workoutRaw {
            guard let startTs = num(row, "startTs").map({ Int($0) }), let endTs = num(row, "endTs").map({ Int($0) }),
                  let kcal = num(row, "energyKcal"), let avgHr = num(row, "avgHr"), let maxHr = num(row, "maxHr"),
                  let rawStrain = num(row, "strain") else { continue }
            workouts.append([
                "id": "local_workout_\(startTs)",
                "sport": text(row, "sport") ?? "Activity",
                "start": ISO8601DateFormatter().string(from: Date(timeIntervalSince1970: TimeInterval(startTs))),
                "end": ISO8601DateFormatter().string(from: Date(timeIntervalSince1970: TimeInterval(endTs))),
                "strain": min(21, max(0, rawStrain * 0.21)),
                "avgHr": Int(avgHr.rounded()),
                "maxHr": Int(maxHr.rounded()),
                "kcal": Int(kcal.rounded()),
                "distanceM": num(row, "distanceM").map { Int($0.rounded()) as Any } ?? NSNull(),
            ])
        }

        return ["daily": daily, "sleep": sleep, "workouts": workouts, "timezone": timezone]
    }
}

func performSync() throws -> (daily: Int, sleep: Int, workouts: Int) {
    guard var config = readConfig(), let token = config["token"] as? String, !token.isEmpty else {
        throw SyncError(message: "No sync token configured. Use Configure Sync Token… first.")
    }
    let apiUrl = (config["apiUrl"] as? String) ?? defaultApiUrl
    var base = apiUrl
    while base.hasSuffix("/") { base.removeLast() }
    guard let url = URL(string: base + "/api/ingest"), url.scheme == "https" || url.host == "localhost" || url.host == "127.0.0.1" else {
        throw SyncError(message: "The API URL must use HTTPS (or localhost).")
    }

    let store = LocalStore()
    let payload = try store.payload()
    let body = try JSONSerialization.data(withJSONObject: payload, options: [])

    var request = URLRequest(url: url)
    request.httpMethod = "POST"
    request.timeoutInterval = 15
    request.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
    request.setValue("application/json", forHTTPHeaderField: "Content-Type")
    request.httpBody = body

    let semaphore = DispatchSemaphore(value: 0)
    var responseStatus = 0
    var responseData: Data?
    var responseError: Error?
    URLSession.shared.dataTask(with: request) { data, response, error in
        responseStatus = (response as? HTTPURLResponse)?.statusCode ?? 0
        responseData = data
        responseError = error
        semaphore.signal()
    }.resume()
    _ = semaphore.wait(timeout: .now() + 20)

    if let responseError {
        throw SyncError(message: responseError.localizedDescription)
    }
    guard (200...299).contains(responseStatus) else {
        let detail = responseData.flatMap { String(data: $0, encoding: .utf8) } ?? ""
        let message = responseStatus == 429 ? "Rate limited — try again in a moment." : "Server returned HTTP \(responseStatus). \(detail.prefix(160))"
        throw SyncError(message: message)
    }
    let json = responseData.flatMap { try? JSONSerialization.jsonObject(with: $0) as? [String: Any] }
    let inserted = json?["inserted"] as? [String: Any]
    let counts = (
        daily: (inserted?["daily"] as? NSNumber)?.intValue ?? 0,
        sleep: (inserted?["sleep"] as? NSNumber)?.intValue ?? 0,
        workouts: (inserted?["workouts"] as? NSNumber)?.intValue ?? 0
    )
    config["lastSync"] = [
        "at": isoNow(),
        "inserted": ["daily": counts.daily, "sleep": counts.sleep, "workouts": counts.workouts],
    ]
    try? writeConfig(config)
    return counts
}

final class AppDelegate: NSObject, NSApplicationDelegate {
    var statusItem: NSStatusItem!
    var statusLine: NSMenuItem!
    var syncItem: NSMenuItem!
    var timer: Timer?
    var syncing = false
    var lastError: String?

    func applicationDidFinishLaunching(_ notification: Notification) {
        if CommandLine.arguments.contains("--sync-once") {
            do {
                let counts = try performSync()
                print("Synced: daily \(counts.daily), sleep \(counts.sleep), workouts \(counts.workouts)")
                exit(0)
            } catch {
                fputs("Sync failed: \(error.localizedDescription)\n", stderr)
                exit(1)
            }
        }

        NSApp.setActivationPolicy(.accessory)
        statusItem = NSStatusBar.system.statusItem(withLength: NSStatusItem.squareLength)
        if let button = statusItem.button {
            button.image = NSImage(systemSymbolName: "waveform.path.ecg", accessibilityDescription: "OpenBody Helper")
            button.image?.isTemplate = true
        }
        buildMenu()
        updateStatus("Starting…")
        syncNow(manual: false)
        timer = Timer.scheduledTimer(withTimeInterval: 15 * 60, repeats: true) { [weak self] _ in
            self?.syncNow(manual: false)
        }
    }

    func buildMenu() {
        let menu = NSMenu()
        let title = NSMenuItem(title: "OpenBody Helper", action: nil, keyEquivalent: "")
        title.isEnabled = false
        menu.addItem(title)
        statusLine = NSMenuItem(title: "Starting…", action: nil, keyEquivalent: "")
        statusLine.isEnabled = false
        menu.addItem(statusLine)
        menu.addItem(.separator())
        syncItem = NSMenuItem(title: "Sync Now", action: #selector(syncNowAction), keyEquivalent: "s")
        syncItem.target = self
        menu.addItem(syncItem)
        let dashboard = NSMenuItem(title: "Open Dashboard", action: #selector(openDashboard), keyEquivalent: "d")
        dashboard.target = self
        menu.addItem(dashboard)
        let connect = NSMenuItem(title: "Connect AI", action: #selector(openConnect), keyEquivalent: "")
        connect.target = self
        menu.addItem(connect)
        menu.addItem(.separator())
        let token = NSMenuItem(title: "Configure Sync Token…", action: #selector(configureToken), keyEquivalent: "")
        token.target = self
        menu.addItem(token)
        let setup = NSMenuItem(title: "Open Setup Guide", action: #selector(openSetup), keyEquivalent: "")
        setup.target = self
        menu.addItem(setup)
        menu.addItem(.separator())
        let quit = NSMenuItem(title: "Quit OpenBody Helper", action: #selector(quitApp), keyEquivalent: "q")
        quit.target = self
        menu.addItem(quit)
        statusItem.menu = menu
    }

    func updateStatus(_ text: String) {
        statusLine?.title = text
    }

    func formattedLastSync() -> String {
        guard let config = readConfig(), let lastSync = config["lastSync"] as? [String: Any], let at = lastSync["at"] as? String else {
            return "Not synced yet"
        }
        let formatter = ISO8601DateFormatter()
        guard let date = formatter.date(from: at) else { return "Last sync recorded" }
        let relative = RelativeDateTimeFormatter()
        relative.unitsStyle = .short
        return "Last sync \(relative.localizedString(for: date, relativeTo: Date()))"
    }

    func syncNow(manual: Bool) {
        if syncing { return }
        syncing = true
        syncItem?.isEnabled = false
        updateStatus("Syncing…")
        DispatchQueue.global(qos: .utility).async {
            do {
                let counts = try performSync()
                DispatchQueue.main.async {
                    self.syncing = false
                    self.syncItem?.isEnabled = true
                    self.lastError = nil
                    self.updateStatus("\(self.formattedLastSync()) · +\(counts.daily) days")
                }
            } catch {
                DispatchQueue.main.async {
                    self.syncing = false
                    self.syncItem?.isEnabled = true
                    self.lastError = error.localizedDescription
                    self.updateStatus("Sync failed: \(error.localizedDescription)")
                    if manual {
                        let alert = NSAlert()
                        alert.messageText = "OpenBody Helper could not sync"
                        alert.informativeText = error.localizedDescription
                        alert.alertStyle = .warning
                        alert.runModal()
                    }
                }
            }
        }
    }

    @objc func syncNowAction() { syncNow(manual: true) }

    @objc func openDashboard() {
        if let url = URL(string: "https://openbody.vercel.app/app") { NSWorkspace.shared.open(url) }
    }

    @objc func openConnect() {
        if let url = URL(string: "https://openbody.vercel.app/connect") { NSWorkspace.shared.open(url) }
    }

    @objc func openSetup() {
        if let url = URL(string: "https://openbody.vercel.app/onboarding") { NSWorkspace.shared.open(url) }
    }

    @objc func configureToken() {
        let alert = NSAlert()
        alert.messageText = "Connect OpenBody Helper"
        alert.informativeText = "Paste the Helper sync token from https://openbody.vercel.app/connect.\nIt only writes your own summaries to your own account."
        alert.addButton(withTitle: "Save")
        alert.addButton(withTitle: "Cancel")
        let field = NSTextField(frame: NSRect(x: 0, y: 0, width: 360, height: 24))
        field.placeholderString = "openbody_sync_…"
        alert.accessoryView = field
        alert.window.initialFirstResponder = field
        if alert.runModal() == .alertFirstButtonReturn {
            let token = field.stringValue.trimmingCharacters(in: .whitespacesAndNewlines)
            guard !token.isEmpty else { return }
            var config = readConfig() ?? [:]
            config["apiUrl"] = (config["apiUrl"] as? String) ?? defaultApiUrl
            config["token"] = token
            config["deviceName"] = (config["deviceName"] as? String) ?? "OpenBody Strap"
            config["pairedAt"] = (config["pairedAt"] as? String) ?? isoNow()
            do {
                try writeConfig(config)
                syncNow(manual: true)
            } catch let err {
                let alert = NSAlert()
                alert.messageText = "Could not save the token"
                alert.informativeText = err.localizedDescription
                alert.runModal()
            }
        }
    }

    @objc func quitApp() { NSApp.terminate(nil) }
}

let app = NSApplication.shared
let delegate = AppDelegate()
app.delegate = delegate
app.run()
