// A small tile on the desktop that shows whether dexy is on, and toggles it when clicked.
import AppKit

let dexyPaths = ["/opt/homebrew/bin/dexy", "/usr/local/bin/dexy"]

func run(_ path: String, _ args: [String]) -> String {
    let process = Process()
    let pipe = Pipe()
    process.executableURL = URL(fileURLWithPath: path)
    process.arguments = args
    process.standardOutput = pipe
    process.standardError = Pipe()
    process.standardInput = FileHandle.nullDevice
    do { try process.run() } catch { return "" }
    let data = pipe.fileHandleForReading.readDataToEndOfFile()
    process.waitUntilExit()
    return String(data: data, encoding: .utf8) ?? ""
}

func isDexyOn() -> Bool {
    run("/usr/bin/pmset", ["-g"]).range(of: #"SleepDisabled\s+1"#, options: .regularExpression) != nil
}

final class Tile: NSVisualEffectView {
    private let pill = NSTextField(labelWithString: "💊")
    private let label = NSTextField(labelWithString: "")
    private var isOn = false
    private var busy = false
    private var mouseStart = NSPoint.zero
    private var windowStart = NSPoint.zero
    private var dragged = false

    override init(frame: NSRect) {
        super.init(frame: frame)
        material = .hudWindow
        blendingMode = .behindWindow
        state = .active
        wantsLayer = true
        layer?.cornerRadius = 16
        layer?.masksToBounds = true

        pill.font = .systemFont(ofSize: 30)
        pill.wantsLayer = true
        label.font = .systemFont(ofSize: 15, weight: .semibold)
        label.textColor = .labelColor

        let stack = NSStackView(views: [pill, label])
        stack.spacing = 8
        stack.translatesAutoresizingMaskIntoConstraints = false
        addSubview(stack)
        NSLayoutConstraint.activate([
            stack.centerXAnchor.constraint(equalTo: centerXAnchor),
            stack.centerYAnchor.constraint(equalTo: centerYAnchor),
        ])
        refresh()
    }

    required init?(coder: NSCoder) { fatalError("not used") }

    func refresh() {
        DispatchQueue.global(qos: .utility).async {
            let on = isDexyOn()
            DispatchQueue.main.async { self.show(on) }
        }
    }

    private func show(_ on: Bool) {
        isOn = on
        label.stringValue = on ? "dexy on" : "dexy off"
        pill.alphaValue = on ? 1 : 0.35
        setAccessibilityLabel(label.stringValue)
    }

    private func toggle() {
        guard !busy, let dexy = dexyPaths.first(where: { FileManager.default.isExecutableFile(atPath: $0) }) else { return }
        busy = true
        label.stringValue = "…"
        let target = isOn ? "off" : "on"
        DispatchQueue.global(qos: .userInitiated).async {
            _ = run(dexy, [target])
            let on = isDexyOn()
            DispatchQueue.main.async {
                self.busy = false
                self.show(on)
            }
        }
    }

    // A click toggles; a drag moves the tile, and the new position is remembered.
    override func hitTest(_ point: NSPoint) -> NSView? { frame.contains(point) ? self : nil }
    override func acceptsFirstMouse(for event: NSEvent?) -> Bool { true }

    override func mouseDown(with event: NSEvent) {
        mouseStart = NSEvent.mouseLocation
        windowStart = window?.frame.origin ?? .zero
        dragged = false
    }

    override func mouseDragged(with event: NSEvent) {
        let now = NSEvent.mouseLocation
        let dx = now.x - mouseStart.x, dy = now.y - mouseStart.y
        if abs(dx) + abs(dy) > 4 { dragged = true }
        if dragged { window?.setFrameOrigin(NSPoint(x: windowStart.x + dx, y: windowStart.y + dy)) }
    }

    override func mouseUp(with event: NSEvent) {
        if dragged { window?.saveFrame(usingName: "tile") } else { toggle() }
    }

    override func menu(for event: NSEvent) -> NSMenu? {
        let menu = NSMenu()
        menu.addItem(withTitle: "Quit dexy widget", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "")
        return menu
    }
}

let app = NSApplication.shared
app.setActivationPolicy(.accessory)

let size = NSSize(width: 150, height: 56)
let area = NSScreen.main?.visibleFrame ?? NSRect(x: 0, y: 0, width: 1440, height: 900)
let origin = NSPoint(x: area.maxX - size.width - 24, y: area.maxY - size.height - 24)
let window = NSWindow(contentRect: NSRect(origin: origin, size: size), styleMask: .borderless, backing: .buffered, defer: false)
window.level = NSWindow.Level(rawValue: Int(CGWindowLevelForKey(.desktopIconWindow)) + 1)
window.collectionBehavior = [.canJoinAllSpaces, .stationary, .ignoresCycle]
window.isOpaque = false
window.backgroundColor = .clear
window.hasShadow = true
let tile = Tile(frame: NSRect(origin: .zero, size: size))
window.contentView = tile
window.setFrameUsingName("tile")
window.orderFrontRegardless()

let timer = Timer.scheduledTimer(withTimeInterval: 5, repeats: true) { _ in tile.refresh() }
timer.tolerance = 1
app.run()
