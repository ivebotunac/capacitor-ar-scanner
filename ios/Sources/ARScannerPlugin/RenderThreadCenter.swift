import UIKit

/// A view's centre for SceneKit's render callback, which must never wait on the main thread.
/// SceneKit holds its render lock while it calls the delegate, and a window rotation (every
/// iPhone Duo fold) takes the same lock on the main thread, so a `DispatchQueue.main.sync`
/// from the callback deadlocks and the scene-update watchdog kills the app (0x8BADF00D).
final class RenderThreadCenter {
    private let lock = NSLock()
    private var value: CGPoint?

    /// The centre last seen on the main thread, nil until it has been read once.
    /// Off the main thread it schedules a refresh and returns without waiting for it.
    func read(of view: UIView) -> CGPoint? {
        if Thread.isMainThread {
            update(view)
        } else {
            DispatchQueue.main.async { [weak self, weak view] in
                guard let self = self, let view = view else { return }
                self.update(view)
            }
        }
        lock.lock()
        defer { lock.unlock() }
        return value
    }

    private func update(_ view: UIView) {
        let center = CGPoint(x: view.bounds.midX, y: view.bounds.midY)
        lock.lock()
        value = center
        lock.unlock()
    }
}
