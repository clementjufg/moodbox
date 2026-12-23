import SwiftUI

struct Mood: Decodable {
    let id, name, desc, row, bpm, wave, bg, ink: String
    let energy: Int
    /// Jours réservés (MM-JJ) d'un mood de saison ; vide pour les autres.
    let on: [String]

    static let all: [Mood] = {
        guard let url = Bundle.main.url(forResource: "moods", withExtension: "json"), let data = try? Data(contentsOf: url),
              let moods = try? JSONDecoder().decode([Mood].self, from: data), !moods.isEmpty else { return [fallback] }
        return moods
    }()

    static let fallback = Mood(id: "dimanche-lent", name: "Dimanche lent", desc: "Une humeur, une playlist.", row: "Calme & acoustique",
                               bpm: "60–90", wave: "sine", bg: "#1f2b48", ink: "#9cc2ff", energy: 1, on: [])

    /// Le même mood pour tout le monde un jour donné ; aucun retour avant 90 jours.
    static func of(_ date: Date) -> Mood {
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = .current
        let c = calendar.dateComponents([.month, .day], from: date)
        let key = String(format: "%02d-%02d", c.month ?? 1, c.day ?? 1)
        if let season = all.first(where: { $0.on.contains(key) }) { return season }
        let pool = all.filter { $0.on.isEmpty }
        guard !pool.isEmpty else { return fallback }
        let origin = calendar.date(from: DateComponents(year: 2026, month: 1, day: 1)) ?? date
        let day = calendar.dateComponents([.day], from: origin, to: calendar.startOfDay(for: date)).day ?? 0
        // 37 est premier avec 90 : on change d'univers chaque jour et on passe par tous les moods.
        return pool[((day * 37 + 11) % pool.count + pool.count) % pool.count]
    }

    var url: URL? { URL(string: "moodbox://m/\(id)") }
    var background: Color { Color(hex: bg) }
    var stroke: Color { Color(hex: ink) }

    /// Couleur du texte : le trait de la pochette s'il est assez lisible, sinon noir ou blanc.
    var text: Color {
        let b = Self.luminance(bg), i = Self.luminance(ink)
        if (max(b, i) + 0.05) / (min(b, i) + 0.05) >= 4.5 { return stroke }
        return b > 0.18 ? .black : .white
    }

    private static func luminance(_ hex: String) -> Double {
        let c = Color.channels(hex).map { $0 <= 0.03928 ? $0 / 12.92 : pow(($0 + 0.055) / 1.055, 2.4) }
        return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
    }
}

extension Color {
    static func channels(_ hex: String) -> [Double] {
        let v = UInt32(hex.dropFirst(), radix: 16) ?? 0
        return [16, 8, 0].map { Double((v >> $0) & 255) / 255 }
    }

    init(hex: String) {
        let c = Self.channels(hex)
        self.init(red: c[0], green: c[1], blue: c[2])
    }
}
