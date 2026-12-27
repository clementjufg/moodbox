// Ajoute une piste son à une vidéo, sans toucher à l'image. usage : son <video.mp4> <son.m4a> <sortie.mp4>
import AVFoundation
let a = CommandLine.arguments.map { URL(fileURLWithPath: $0) }, c = AVMutableComposition()
let v = AVURLAsset(url: a[1]), s = AVURLAsset(url: a[2]), d = v.duration
try! c.addMutableTrack(withMediaType: .video, preferredTrackID: 1)!.insertTimeRange(CMTimeRange(start: .zero, duration: d), of: v.tracks(withMediaType: .video)[0], at: .zero)
try! c.addMutableTrack(withMediaType: .audio, preferredTrackID: 2)!.insertTimeRange(CMTimeRange(start: .zero, duration: min(d, s.duration)), of: s.tracks(withMediaType: .audio)[0], at: .zero)
try? FileManager.default.removeItem(at: a[3])
let e = AVAssetExportSession(asset: c, presetName: AVAssetExportPresetPassthrough)!
e.outputURL = a[3]; e.outputFileType = .mp4; e.shouldOptimizeForNetworkUse = true
let g = DispatchSemaphore(value: 0); e.exportAsynchronously { g.signal() }; g.wait()
if e.status != .completed { print("échec", e.error ?? ""); exit(1) }
print("son ajouté", a[3].lastPathComponent)
