import SwiftUI

/// Pochette générative : même dessin que dans l'app (src/ui/covers.ts et src/core/utils.ts), trait pour trait.
struct Cover: View {
    let mood: Mood

    var body: some View {
        Canvas { g, size in
            let w = size.width, h = size.height, e = Double(mood.energy), ink = GraphicsContext.Shading.color(mood.stroke)
            var random = Mulberry(seed: Self.hash(mood.id))
            if mood.wave == "lissajous" {
                for layer in 0..<3 {
                    let l = Double(layer), delta = l * 0.6 + random.next()
                    var path = Path()
                    for i in 0...360 {
                        let s = Double(i) / 360 * 2 * .pi
                        let p = CGPoint(x: w / 2 + sin(3 * s + delta) * (w * 0.34 - l * 4), y: h * 0.46 + sin(2 * s) * (h * 0.32 - l * 4))
                        if i == 0 { path.move(to: p) } else { path.addLine(to: p) }
                    }
                    g.opacity = layer == 0 ? 1 : 0.35
                    g.stroke(path, with: ink, style: StrokeStyle(lineWidth: max(1.5, w / 70), lineJoin: .round))
                }
            } else {
                let cycles = [1.2, 1.8, 2.6, 3.6, 5][min(4, max(0, mood.energy - 1))] + random.next() * 0.5
                let amp = h * (0.1 + e * 0.03), layers = mood.energy <= 2 ? 3 : 1
                for layer in 0..<layers {
                    let l = Double(layer), shift = layers > 1 ? (l - 1) * h * 0.12 : 0
                    var path = Path()
                    for x in stride(from: 0, through: w, by: 0.5) {
                        let y = h * 0.46 + shift - Self.wave(mood.wave, x / w * cycles + l * 0.33, 1.3) * amp
                        if x == 0 { path.move(to: CGPoint(x: x, y: y)) } else { path.addLine(to: CGPoint(x: x, y: y)) }
                    }
                    g.opacity = layer == 0 ? 1 : 0.35
                    g.stroke(path, with: ink, style: StrokeStyle(lineWidth: max(2, w / (mood.energy <= 2 ? 60 : 42)), lineJoin: .round))
                }
            }
            g.opacity = 1
            let step = w / 16
            for i in 0..<16 where random.next() < 0.15 + e * 0.13 {
                let hot = mood.energy >= 4 && random.next() > 0.8
                let height = step * 0.45 * (random.next() > 0.75 ? 2 : 1)
                g.fill(Path(CGRect(x: Double(i) * step + step * 0.22, y: h - step * 0.9 - height, width: step * 0.56, height: height)),
                       with: hot ? .color(Color(hex: "#ff3d1a")) : ink)
            }
        }
        .accessibilityHidden(true)
    }

    private static func hash(_ s: String) -> UInt32 {
        s.utf16.reduce(2_166_136_261) { ($0 ^ UInt32($1)) &* 16_777_619 }
    }

    private static func wave(_ kind: String, _ p: Double, _ t: Double) -> Double {
        let f = p - floor(p), tau = 2 * Double.pi
        switch kind {
        case "tri": return 4 * abs(f - 0.5) - 1
        case "square": return f < 0.5 ? 0.85 : -0.85
        case "saw": return 1 - 2 * f
        case "acid":
            let k = 7 + 5 * sin(t * 0.7)
            return (1 - 2 * f) * 0.65 + 0.55 * sin(tau * f * k) * exp(-f * 4)
        case "clip":
            let v = ((1 - 2 * f) * 0.7 + sin(tau * p * 3.01) * 0.5 + sin(p * 91.7 + t * 23) * 0.22) * 1.9
            return max(-0.9, min(0.9, v))
        case "jazz":
            return (sin(tau * p) + 0.45 * sin(tau * 2.01 * p + sin(t * 1.3)) + 0.25 * sin(tau * 3 * p + t)) / 1.45
        default: return sin(tau * p)
        }
    }
}

/// Générateur mulberry32, identique à celui de l'app.
struct Mulberry {
    private var a: UInt32
    init(seed: UInt32) { a = seed }

    mutating func next() -> Double {
        a = a &+ 0x6d2b79f5
        var t = (a ^ (a >> 15)) &* (1 | a)
        t = (t &+ ((t ^ (t >> 7)) &* (61 | t))) ^ t
        return Double(t ^ (t >> 14)) / 4_294_967_296
    }
}
