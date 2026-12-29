// Section positions form the stops. Scrolling stays native, including anchor navigation.
(() => {
    const sections = [$("#home"), ...all(".catalog")]
    const slot = $(".lift-slot")
    const art = $(".hero_art")
    const up = $('[data-step="1"]')
    const down = $('[data-step="-1"]')
    const display = $("#floor")
    const mobile = matchMedia("(max-width: 740px)")
    const clamp = value => Math.min(1, Math.max(0, value))
    const mix = (from, to, amount) => from + (to - from) * amount
    let current = -1
    let anchors, start, dock
    let scheduled = false

    function measure() {
        const box = slot.getBoundingClientRect()
        start = {top: box.top + scrollY, left: box.left, width: box.width, height: box.height}
        const maxScroll = root.scrollHeight - innerHeight
        anchors = sections.map((section, i) => i === 0 ? 0 :
            Math.min(maxScroll, section.getBoundingClientRect().top + scrollY - (mobile.matches ? 76 : 0)))
        const rail = $("#services").getBoundingClientRect()
        const width = Math.min(rail.width * .25, 360)
        dock = {width, left: rail.right - width, height: innerHeight * .86, top: innerHeight * .07}
        update()
    }

    function update() {
        scheduled = false
        const y = Math.max(0, scrollY)
        let position = 0
        for (let i = 1; i < anchors.length; i++) {
            position += clamp((y - anchors[i-1]) / Math.max(1, anchors[i] - anchors[i-1]))
        }
        // A long open description should not switch floors until the next section is visible.
        let active = 0
        for (let i = 1; i < anchors.length; i++) {
            const threshold = Math.min(innerHeight * .38, (anchors[i] - anchors[i-1]) * .5)
            if (y >= anchors[i] - threshold) active = i
        }
        if (active !== current) {
            current = active
            display.value = String(sections.length - current).padStart(2, "0")
            up.disabled = current === 0
            down.disabled = current === sections.length - 1
            all("nav a").forEach(link => {
                if (link.hash === "#" + sections[current].id) link.setAttribute("aria-current", "location")
                else link.removeAttribute("aria-current")
            })
        }

        const progress = (reduced.matches ? current : position) / (sections.length - 1)
        const compact = mobile.matches && y >= start.top + start.height - 156
        art.classList.toggle("compact", compact)
        if (mobile.matches) {
            art.style.cssText = ""
            if (compact) {
                const height = Math.max(76, start.top + start.height - y)
                art.style.height = height + "px"
                art.style.setProperty("--travel", ((height - 76) / 2 + progress * 22) + "px")
            } else if (y > start.top) {
                const visible = Math.max(76, start.top + start.height - y)
                const car = Math.max(54, visible - 22)
                art.style.setProperty("--car", car + "px")
                art.style.setProperty("--travel", (y - start.top) + "px")
                $(".controls").style.top = (start.height - visible / 2) + "px"
            }
            if (compact || y <= start.top) $(".controls").style.top = ""
            return
        }
        $(".controls").style.top = ""
        const t = reduced.matches ? Number(current > 0) : clamp(y / (anchors[1] * .68))
        const ease = t * t * (3 - 2 * t)
        const width = mix(start.width, dock.width, ease)
        const height = mix(start.height, dock.height, ease)
        const cabinHeight = Math.min(width * 14 / 15, height * (1 - .46 * ease))
        const travel = (height - cabinHeight) * progress
        art.style.cssText = `
            position: fixed; inset: auto;
            top: ${mix(start.top, dock.top, ease)}px;
            left: ${mix(start.left, dock.left, ease)}px;
            width: ${width}px; height: ${height}px;
            --car: ${cabinHeight}px; --travel: ${travel}px;
        `
    }

    function navigate(delta) {
        const target = sections[current + delta]
        if (target) target.scrollIntoView({block: "start"})
    }
    up.onclick = () => navigate(-1)
    down.onclick = () => navigate(1)
    addEventListener("scroll", () => {
        if (!scheduled) {
            scheduled = true
            requestAnimationFrame(update)
        }
    }, {passive: true})
    addEventListener("resize", measure)
    reduced.addEventListener("change", measure)
    const observer = new ResizeObserver(measure)
    sections.forEach(section => observer.observe(section))
    measure()
})()
