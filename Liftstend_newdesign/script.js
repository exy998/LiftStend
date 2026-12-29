const $ = selector => document.querySelector(selector)
const all = selector => document.querySelectorAll(selector)
const reduced = matchMedia("(prefers-reduced-motion: reduce)")
const root = document.documentElement

$("#theme").onclick = () => {
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark"
    try { localStorage.theme = root.dataset.theme } catch {}
}

function setMenu(open) {
    $("#menu").setAttribute("aria-expanded", open)
    $("#nav").classList.toggle("open", open)
    if (open) $("#nav a").focus({preventScroll: true})
}
$("#menu").onclick = () => setMenu(!$("#nav").classList.contains("open"))
document.addEventListener("click", e => {
    if (!e.target.closest("#menu")) setMenu(false)
})
document.addEventListener("keydown", e => {
    if (e.key === "Escape" && $("#nav").classList.contains("open")) {
        setMenu(false)
        $("#menu").focus()
    }
})

equipment.forEach(item => {
    const details = document.createElement("details")
    const summary = document.createElement("summary")
    const title = document.createElement("strong")
    const kind = document.createElement("small")
    title.textContent = item.name
    kind.textContent = item.kind
    summary.append(title, kind)
    details.append(summary)
    if (item.image) {
        const figure = document.createElement("figure")
        const photo = new Image()
        photo.alt = item.name
        photo.loading = "lazy"
        photo.src = "main_img/" + item.image
        figure.className = "stage"
        figure.append(photo)
        details.append(figure)
    }
    const description = document.createElement("p")
    description.textContent = item.description
    details.append(description)
    item.clips?.forEach(index => {
        const link = document.createElement("a")
        link.textContent = "▷ " + videos[index][0]
        link.href = "#video"
        link.onclick = () => {
            clip = index
            play(false)
        }
        details.append(link)
    })
    $(".equipment").append(details)
})

const choices = all(".models button")
function selectStand(index) {
    const stand = stands[index]
    const name = choices[index].firstChild.textContent
    choices.forEach((button,i) => button.setAttribute("aria-pressed", index === i))
    $("#photo").src = "main_img/" + stand.image
    $("#photo").alt = "Стенд для плат " + name
    $("#type").textContent = stand.type
    $("#description").textContent = stand.description
    $("#features").open = false
}
choices.forEach((button,index) => {
    button.onclick = () => {
        selectStand(index)
        if (!reduced.matches) $("#model").animate([{opacity: .25, transform: "translateY(8px)"}, {opacity: 1, transform: "none"}], 300)
    }
})
selectStand(0)

$("#copy").onclick = async event => {
    const button = event.currentTarget
    try {
        await navigator.clipboard.writeText($("#company").innerText)
        button.textContent = "Скопировано"
    } catch {
        window.getSelection().selectAllChildren($("#company"))
        button.textContent = "Текст выделен для копирования"
    }
    setTimeout(() => button.textContent = "Скопировать реквизиты", 2000)
}

let clip = 0
let provider = 1
function play(scroll = true) {
    $("#play").hidden = true
    $("#stop").hidden = false
    $("iframe").hidden = false
    $("iframe").title = videos[clip][0]
    $("iframe").src = videos[clip][provider]
    all(".sources [aria-pressed]").forEach((btn,i) => btn.setAttribute("aria-pressed", provider === i+1))
    all("#clips button").forEach((btn,i) => btn.setAttribute("aria-pressed", clip === i))
    const box = $("#player").getBoundingClientRect()
    if (scroll && (box.top < 82 || box.bottom > innerHeight)) $("#player").scrollIntoView({block: "center"})
}
videos.forEach(([name],i) => {
    const button = document.createElement("button")
    button.textContent = name
    button.onclick = () => {
        clip = i
        play()
    }
    $("#clips").append(button)
})
all(".sources [aria-pressed]").forEach((button,i) => {
    button.onclick = () => {
        provider = i + 1
        play()
    }
})
$("#play").onclick = play
$("#stop").onclick = () => {
    $("iframe").removeAttribute("src")
    $("iframe").hidden = true
    $("#stop").hidden = true
    $("#play").hidden = false
    clip = 0
    $("#play").focus({preventScroll: true})
    all("#clips button").forEach(btn => btn.removeAttribute("aria-pressed"))
}

// Illuminate a short sequence of code without replacing the accessible label.
all("nav > *, .action, .equipment summary, .models button, #clips button").forEach(element => {
    const signal = document.createElement("span")
    signal.className = "signal"
    signal.setAttribute("aria-hidden","true")
    element.append(signal)
    let timer
    function pulse() {
        if (reduced.matches) return
        clearInterval(timer)
        let ticks = 0
        timer = setInterval(() => {
            signal.textContent = Math.random().toString(2).slice(2,11)
            if (++ticks === 8) {
                clearInterval(timer)
                signal.textContent = ""
            }
        }, 60)
    }
    element.addEventListener("pointerenter", pulse)
    element.addEventListener("focus", pulse)
})
