// 用 macOS 內建 GM 音色庫（gs_instruments.dls）把音符清單渲染成 WAV。免下載、免版權（音色庫是系統內建）。
// 用法：swift gm_render.swift notes.json out.wav
// notes.json：{"sr":48000,"T":秒,"notes":[[開始秒, 長度秒, 樂器 program, MIDI 音高, 力度, 是否鼓組(0/1)], ...]}
import AVFoundation
import Foundation

let args = CommandLine.arguments
let J = try! JSONSerialization.jsonObject(with: Data(contentsOf: URL(fileURLWithPath: args[1]))) as! [String: Any]
let sr = (J["sr"] as? Double) ?? 48000
let T = J["T"] as! Double
let notes = (J["notes"] as! [[Double]])
let bank = URL(fileURLWithPath: "/System/Library/Components/CoreAudio.component/Contents/Resources/gs_instruments.dls")

let engine = AVAudioEngine()
let fmt = AVAudioFormat(standardFormatWithSampleRate: sr, channels: 2)!
var samplers: [String: AVAudioUnitSampler] = [:]
for n in notes {
    let key = "\(Int(n[2]))-\(Int(n[5]))"
    if samplers[key] != nil { continue }
    let s = AVAudioUnitSampler()
    engine.attach(s); engine.connect(s, to: engine.mainMixerNode, format: fmt)
    let drum = n[5] > 0.5
    try! s.loadSoundBankInstrument(at: bank, program: UInt8(n[2]),
        bankMSB: UInt8(drum ? kAUSampler_DefaultPercussionBankMSB : kAUSampler_DefaultMelodicBankMSB),
        bankLSB: UInt8(kAUSampler_DefaultBankLSB))
    samplers[key] = s
}
try! engine.enableManualRenderingMode(.offline, format: fmt, maximumFrameCount: 256)
try! engine.start()

// 事件：(時間, 開/關, sampler key, 音高, 力度)
var ev: [(Double, Bool, String, UInt8, UInt8)] = []
for n in notes {
    let key = "\(Int(n[2]))-\(Int(n[5]))"
    ev.append((n[0], true, key, UInt8(n[3]), UInt8(n[4])))
    ev.append((n[0] + n[1], false, key, UInt8(n[3]), 0))
}
ev.sort { $0.0 < $1.0 || ($0.0 == $1.0 && !$0.1 && $1.1) }

let total = AVAudioFramePosition(T * sr)
let out = try! AVAudioFile(forWriting: URL(fileURLWithPath: args[2]), settings: fmt.settings)
let buf = AVAudioPCMBuffer(pcmFormat: engine.manualRenderingFormat, frameCapacity: 256)!
var ei = 0
while engine.manualRenderingSampleTime < total {
    let now = Double(engine.manualRenderingSampleTime) / sr
    while ei < ev.count && ev[ei].0 <= now + 256 / sr {
        let e = ev[ei]; let s = samplers[e.2]!
        if e.1 { s.startNote(e.3, withVelocity: e.4, onChannel: 0) } else { s.stopNote(e.3, onChannel: 0) }
        ei += 1
    }
    let n = AVAudioFrameCount(min(256, total - engine.manualRenderingSampleTime))
    let st = try! engine.renderOffline(n, to: buf)
    if st == .success { try! out.write(from: buf) } else { break }
}
print("→", args[2])
