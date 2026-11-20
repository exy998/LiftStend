const hd = document.getElementById("header")
let headerIsSmall = false
let activeScrollFrame = 0

function toggleHeaderSmall(scrollPos) {
    if(headerIsSmall === false && scrollPos > 90) {
        hd.classList.add("small_header")
        headerIsSmall = true
    }else if(headerIsSmall === true && scrollPos <= 90) {
        hd.classList.remove("small_header")
        headerIsSmall = false
    }
}

let scrollTick = false
window.addEventListener("scroll", function() {
    if(scrollTick) {
        return
    }
    scrollTick = true
    requestAnimationFrame(function() {
        toggleHeaderSmall(window.scrollY)
        updateActiveNavLink()
        scrollTick = false
    })
}, { passive: true })

const themeButtons = document.querySelectorAll("#theme_toggle, #theme_toggle_fixed")

function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme)
    try {
        localStorage.setItem("theme", theme)
    } catch (error) {
    }
    themeButtons.forEach(button => {
        button.setAttribute("aria-label", theme === "dark"
            ? "Включить светлую тему"
            : "Включить тёмную тему")
    })
}

themeButtons.forEach(button => {
    button.addEventListener("click", function() {
        const current = document.documentElement.getAttribute("data-theme")
        applyTheme(current === "dark" ? "light" : "dark")
    })
})

applyTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light")

const burger = document.getElementById("burger")
const nav = document.getElementById("nav")
burger.addEventListener("click", function() {
    nav.classList.toggle("open")
})

const navLinks = document.querySelectorAll(".nav_link")
navLinks.forEach(link => {
    link.addEventListener("click", function() {
        nav.classList.remove("open")
    })
})

const sectionIds = ["home", "stands", "services", "video", "contacts"]
function updateActiveNavLink() {
    const line = window.scrollY + headerOffset() + 40
    let current = sectionIds[0]
    sectionIds.forEach(id => {
        const section = document.getElementById(id)
        if(section && section.offsetTop <= line) {
            current = id
        }
    })
    if(window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
        current = sectionIds[sectionIds.length - 1]
    }
    navLinks.forEach(link => {
        link.classList.toggle("is_current", link.getAttribute("href") === "#" + current)
    })
}

const moreHeaders = document.querySelectorAll(".more_header")
moreHeaders.forEach(header => {
    header.addEventListener("click", function() {
        this.parentElement.classList.toggle("open")
    })
})

let currentYoutubeUrl = "";
let currentRutubeUrl = "";
const cards = document.querySelectorAll(".video_card");
cards.forEach(card => {
    card.addEventListener('click', function() {
        currentYoutubeUrl = this.getAttribute("data-video-url-youtube");
        currentRutubeUrl = this.getAttribute("data-video-url-rutube");
        const videoPlayer = document.querySelector(".iframe");
        videoPlayer.setAttribute('src', currentRutubeUrl);
        switchButtonYoutube.classList.remove("active_button_youtube")
        switchButtonRutube.classList.add("active_button_rutube")
        document.querySelector(".modal").classList.add("open");
    })
})

const closeButton = document.querySelector(".modal_box_button");
const videoModal = document.querySelector(".modal");
function closeVideoModal() {
    if(!videoModal.classList.contains("open")) {
        return
    }
    videoModal.classList.remove("open");
    const videoPlayer = document.querySelector(".iframe");
    setTimeout(() => {
        if(videoModal.classList.contains("open") === false) {
            videoPlayer.setAttribute("src", "");
        }
    }, 400)
    switchButtonYoutube.classList.remove("active_button_youtube")
    switchButtonRutube.classList.add("active_button_rutube")
}

closeButton.addEventListener("click", closeVideoModal)

videoModal.addEventListener("click", function(event) {
    if(event.target === videoModal) {
        closeVideoModal()
    }
})

document.addEventListener("keydown", function(event) {
    if(event.key === "Escape" && videoModal.classList.contains("open")) {
        closeVideoModal()
    }
})

const switchButtonYoutube = document.querySelector(".modal_switch_button_youtube");
switchButtonYoutube.addEventListener("click", function() {
    const videoPlayer = document.querySelector(".iframe");
    videoPlayer.setAttribute("src", "");
    videoPlayer.setAttribute('src', currentYoutubeUrl);
    switchButtonRutube.classList.remove("active_button_rutube")
    switchButtonYoutube.classList.add("active_button_youtube")
})
const switchButtonRutube = document.querySelector(".modal_switch_button_rutube");
switchButtonRutube.addEventListener("click", function() {
    const videoPlayer = document.querySelector(".iframe");
    videoPlayer.setAttribute("src", "");
    videoPlayer.setAttribute('src', currentRutubeUrl);
    switchButtonYoutube.classList.remove("active_button_youtube")
    switchButtonRutube.classList.add("active_button_rutube")
})

const elementToCopy = document.querySelectorAll(".copy_inf");
elementToCopy.forEach(element => {
    element.addEventListener('click', async () => {
        try {
            const rows = element.querySelectorAll('.bank_details_row');
            let textCopy = "";
            rows.forEach(row => {
                const label = row.querySelector('.bank_details_mini_card_inf').textContent;
                const number = row.querySelector('.bank_details_mini_card_inf_number').textContent;
                textCopy = textCopy + label + ": " + number + "\n";
            })
            await navigator.clipboard.writeText(textCopy.trim());
            element.classList.add("copied");
            setTimeout(() => {
                element.classList.remove('copied');
            }, 1200);
        } catch (err) {
            console.error('error', err);
        }
    })
})

const standButtons = document.querySelectorAll("[data-stand]")
const standsDetails = document.querySelector(".stands_details")
let openStandId = ""
let standOpenScrollY = 0
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches

function scrollToPanel(panel) {
    const y = panel.getBoundingClientRect().top + window.scrollY - headerOffset() + 8
    smoothScrollTo(y, false)
}

function smoothScrollTo(targetY, manageHeader) {
    const max = document.documentElement.scrollHeight - window.innerHeight
    const target = Math.max(0, Math.min(targetY, max))
    if(activeScrollFrame) {
        cancelAnimationFrame(activeScrollFrame)
        activeScrollFrame = 0
    }
    if(reduceMotion) {
        window.scrollTo(0, target)
        if(manageHeader !== false) {
            toggleHeaderSmall(target)
        }
        return
    }
    const distance = Math.abs(target - window.scrollY)
    const duration = Math.min(1000, Math.max(300, distance / 0.9))
    const from = window.scrollY
    const start = performance.now()

    function step(now) {
        const t = Math.min(1, (now - start) / duration)
        const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
        const y = from + (target - from) * eased
        window.scrollTo(0, y)
        if(manageHeader !== false) {
            toggleHeaderSmall(y)
        }
        if(t < 1) {
            activeScrollFrame = requestAnimationFrame(step)
        }else{
            activeScrollFrame = 0
        }
    }
    activeScrollFrame = requestAnimationFrame(step)
}

document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", function(event) {
        const id = this.getAttribute("href")
        if(id === "#") {
            return
        }
        const target = document.querySelector(id)
        if(!target) {
            return
        }
        event.preventDefault()
        const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
        const y = target.getBoundingClientRect().top + window.scrollY - padding
        smoothScrollTo(y)
        if(history.replaceState) {
            history.replaceState(null, "", id)
        }
    })
})

function headerOffset() {
    const headerHeight = document.getElementById("header").getBoundingClientRect().height
    return headerHeight + (window.innerWidth <= 680 ? 12 : 20)
}

function closeStandDetails() {
    openStandId = ""
    standsDetails.classList.remove("has_open")
    document.querySelectorAll(".stand_detail.is_open").forEach(panel => {
        panel.classList.remove("is_open")
    })
    document.querySelectorAll(".stand_card.is_open").forEach(card => {
        card.classList.remove("is_open")
    })
}

standButtons.forEach(button => {
    button.addEventListener("click", function() {
        const id = this.getAttribute("data-stand")
        const card = this.closest(".stand_card")
        const alreadyOpen = openStandId === id

        if(alreadyOpen) {
            const savedScrollY = standOpenScrollY
            closeStandDetails()
            smoothScrollTo(savedScrollY, false)
            return
        }

        const panel = document.getElementById(id)
        if(!panel) {
            return
        }

        if(openStandId === "") {
            standOpenScrollY = window.scrollY
        }

        document.querySelectorAll(".stand_detail.is_open").forEach(openPanel => {
            openPanel.classList.remove("is_open")
        })
        document.querySelectorAll(".stand_card.is_open").forEach(openCard => {
            openCard.classList.remove("is_open")
        })
        openStandId = id
        panel.classList.add("is_open")
        card.classList.add("is_open")
        standsDetails.classList.add("has_open")
        scrollToPanel(panel)
    })
})

document.querySelectorAll(".stand_detail_close").forEach(button => {
    button.addEventListener("click", function() {
        const savedScrollY = standOpenScrollY
        closeStandDetails()
        smoothScrollTo(savedScrollY, false)
    })
})

const MAIL_TO = "rz3gt@mail.ru"
const equipmentModal = document.getElementById("equipment_modal")
const equipmentModalKind = document.getElementById("equipment_modal_kind")
const equipmentModalName = document.getElementById("equipment_modal_name")
const equipmentModalText = document.getElementById("equipment_modal_text")
const equipmentModalBullets = document.getElementById("equipment_modal_bullets")
const equipmentModalPhoto = document.getElementById("equipment_modal_photo")
const equipmentModalMail = document.getElementById("equipment_modal_mail")

function closeEquipmentModal() {
    equipmentModal.classList.remove("open")
}

document.querySelectorAll(".equipment_card").forEach(card => {
    card.addEventListener("click", function() {
        const info = EQUIPMENT_INFO[this.getAttribute("data-equipment")]
        if(!info) {
            return
        }

        equipmentModalKind.textContent = info.kind
        equipmentModalName.textContent = info.name
        equipmentModalText.textContent = info.text

        equipmentModalBullets.innerHTML = ""
        info.bullets.forEach(item => {
            const li = document.createElement("li")
            li.textContent = item
            equipmentModalBullets.appendChild(li)
        })

        equipmentModalPhoto.innerHTML = ""
        const photo = document.createElement("img")
        photo.src = info.photo
        photo.alt = info.name
        equipmentModalPhoto.appendChild(photo)

        const subject = "Заявка на ремонт LiftStend: " + info.name
        const body = "Здравствуйте! Меня интересует " + info.name + ".\n\n" +
            "Опишите, пожалуйста, неисправность и приложите реквизиты для выставления счёта.\n"
        equipmentModalMail.href = "mailto:" + MAIL_TO +
            "?subject=" + encodeURIComponent(subject) +
            "&body=" + encodeURIComponent(body)

        equipmentModal.classList.add("open")
    })
})

document.querySelector(".equipment_modal_close").addEventListener("click", closeEquipmentModal)

equipmentModal.addEventListener("click", function(event) {
    if(event.target === equipmentModal) {
        closeEquipmentModal()
    }
})

document.addEventListener("keydown", function(event) {
    if(event.key === "Escape" && equipmentModal.classList.contains("open")) {
        closeEquipmentModal()
    }
})

updateActiveNavLink()
window.addEventListener("load", updateActiveNavLink)
