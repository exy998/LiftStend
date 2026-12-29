(() => {
    const canvas = document.getElementById("matrix")
    const artwork = canvas?.closest(".hero_art")
    const context = canvas?.getContext("2d")
    if (!artwork || !context) return

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    const font = '10px "IBM Plex Mono", monospace'
    const symbols = "0101ABCDEF"
    const lineHeight = 15
    const frameInterval = 1000 / 24
    const colors = {
        dark: { code: "#41d8a4", head: "#a2ffe0", glow: "34, 230, 160" },
        light: { code: "#007c58", head: "#00583f", glow: "0, 135, 95" },
    }
    let width = 0
    let height = 0
    let tracks = []
    let trail = []
    let visible = true
    let frame = 0
    let lastFrame = 0
    let elapsed = 0

    function createTracks() {
        const spacing = 21
        return Array.from({ length: Math.ceil(width / spacing) }, (_, column) => tracks[column] || ({
            x: (column + .5) * spacing,
            phase: Math.random(),
            speed: 16 + Math.random() * 25,
            glyphs: Array.from({ length: 5 + Math.floor(Math.random() * 9) }, () =>
                symbols[Math.floor(Math.random() * symbols.length)]
            ),
        }))
    }

    function brightnessAt(x, y) {
        const horizontal = (x - width * .52) / (width * .43)
        const vertical = (y - height * .49) / (height * .44)
        return Math.min(1, .16 + horizontal ** 2 + vertical ** 2)
    }

    function draw(now) {
        if (!width || !height) return
        const palette = colors[document.documentElement.dataset.theme] || colors.dark
        const activeTrail = trail.filter(point => now - point.start < point.duration)
        trail = activeTrail
        context.clearRect(0, 0, width, height)

        for (const point of activeTrail) {
            const fraction = (now - point.start) / point.duration
            const glow = context.createRadialGradient(point.x, point.y, 0, point.x, point.y, point.radius)
            const alpha = (1 - fraction) * .10
            glow.addColorStop(0, `rgba(${palette.glow}, ${alpha})`)
            glow.addColorStop(1, `rgba(${palette.glow}, 0)`)
            context.globalAlpha = 1
            context.fillStyle = glow
            context.fillRect(point.x - point.radius, point.y - point.radius, point.radius * 2, point.radius * 2)
        }

        context.font = font
        context.textAlign = "center"
        for (const track of tracks) {
            const length = track.glyphs.length
            const pathLength = height + length * lineHeight + 30
            const position = track.phase * pathLength + elapsed / 1000 * track.speed
            const head = Math.floor((position % pathLength) / lineHeight) * lineHeight
            for (let index = 0; index < length; index++) {
                const y = head - index * lineHeight
                if (y < 0 || y > height) continue
                const brightness = brightnessAt(track.x, y)
                let highlight = 0
                for (const point of activeTrail) {
                    const dx = (track.x - point.x) / point.radius
                    const dy = (y - point.y) / point.radius
                    const proximity = Math.max(0, 1 - dx ** 2 - dy ** 2)
                    const age = (now - point.start) / point.duration
                    highlight = Math.max(highlight, proximity ** 2 * (1 - age))
                }
                const tailFade = 1 - index / length
                context.globalAlpha = Math.min(1, (tailFade * (index === 0 ? .55 : .31) + highlight * .74) * brightness)
                context.fillStyle = index === 0 || highlight > .24 ? palette.head : palette.code
                context.fillText(track.glyphs[index], track.x, y)
            }
        }
        // Keep a grid of lit symbols under the pointer, even between falling streams.
        const latest = activeTrail.at(-1)
        if (latest) {
            const fade = 1 - (now - latest.start) / latest.duration
            const radius = latest.radius * .75
            const column = Math.round(latest.x / 14)
            const row = Math.round(latest.y / lineHeight)
            context.fillStyle = palette.head
            for (let dx = -6; dx <= 6; dx++) {
                for (let dy = -6; dy <= 6; dy++) {
                    const x = (column + dx) * 14
                    const y = (row + dy) * lineHeight
                    const distance = Math.hypot(x - latest.x, y - latest.y)
                    if (distance > radius) continue
                    context.globalAlpha = fade * (1 - distance / radius) ** 1.5
                    const index = Math.abs(column + dx + 7 * (row + dy) + Math.floor(elapsed / 120))
                    context.fillText(symbols[index % symbols.length], x, y)
                }
            }
        }
        context.globalAlpha = 1
    }

    function animate(now) {
        frame = 0
        if (!visible || document.hidden || motion.matches) return
        if (!lastFrame || now - lastFrame >= frameInterval - 4) {
            elapsed += lastFrame ? Math.min(now - lastFrame, 100) : 0
            lastFrame = now
            draw(now)
        }
        frame = requestAnimationFrame(animate)
    }

    function updateAnimation() {
        if (frame) cancelAnimationFrame(frame)
        frame = 0
        lastFrame = 0
        if (motion.matches) trail = []
        if (!visible || document.hidden) return
        draw(performance.now())
        if (!motion.matches) frame = requestAnimationFrame(animate)
    }

    function resize() {
        const bounds = canvas.getBoundingClientRect()
        width = bounds.width
        height = bounds.height
        const pixelRatio = Math.min(window.devicePixelRatio || 1, 2)
        canvas.width = Math.round(width * pixelRatio)
        canvas.height = Math.round(height * pixelRatio)
        context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)
        tracks = createTracks()
        trail = []
        updateAnimation()
    }

    function lightAt(x, y, duration, radius) {
        if (motion.matches || !visible) return
        trail.push({ x, y, start: performance.now(), duration, radius })
        if (trail.length > 8) trail.shift()
    }

    artwork.addEventListener("pointermove", event => {
        if (event.pointerType === "touch" || motion.matches) return
        const bounds = canvas.getBoundingClientRect()
        const x = event.clientX - bounds.left
        const y = event.clientY - bounds.top
        const previous = trail[trail.length - 1]
        if (!previous || (x - previous.x) ** 2 + (y - previous.y) ** 2 > 16 ** 2) {
            lightAt(x, y, 620, 115)
        }
    }, { passive: true })

    artwork.addEventListener("pointerdown", event => {
        const bounds = canvas.getBoundingClientRect()
        lightAt(event.clientX - bounds.left, event.clientY - bounds.top, 950, 155)
    }, { passive: true })

    document.querySelectorAll(".hero_buttons .action").forEach((link, index) => {
        link.addEventListener("focus", () => {
            lightAt(width * (index ? .76 : .27), height * .42, 840, 135)
        })
    })

    motion.addEventListener("change", updateAnimation)
    document.addEventListener("visibilitychange", updateAnimation)
    new MutationObserver(updateAnimation).observe(document.documentElement, {
        attributeFilter: ["data-theme"],
    })
    new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting
        updateAnimation()
    }).observe(artwork)
    new ResizeObserver(resize).observe(canvas)
    document.fonts?.ready.then(() => {
        if (motion.matches && visible) draw(performance.now())
    })
    resize()
})()
