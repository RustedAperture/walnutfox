(() => {
    const COPIED_MS = 1000;

    const switcher = document.querySelector(".switch");
    const characterButtons = switcher.querySelectorAll("button");
    const stages = document.querySelectorAll(".stage");
    const status = document.querySelector(".status");

    function showCharacter(name) {
        for (const stage of stages) {
            stage.hidden = stage.dataset.stage !== name;
        }
        for (const button of characterButtons) {
            button.setAttribute("aria-pressed", String(button.dataset.char === name));
        }
    }

    for (const button of characterButtons) {
        button.addEventListener("click", () => showCharacter(button.dataset.char));
    }

    // The switch ships hidden so the page still shows both sheets without this script.
    switcher.hidden = false;
    showCharacter("walnut");

    for (const swatch of document.querySelectorAll(".swatch")) {
        const hex = swatch.dataset.hex;
        const label = swatch.querySelector("code");
        const announcement = `Copied ${hex}`;
        let tapCount = 0;
        let lastConfirmedTap = 0;
        let resetTimer;

        swatch.addEventListener("click", async () => {
            const tap = ++tapCount;
            try {
                await navigator.clipboard.writeText(hex);
            } catch {
                // Clipboard is missing or refused (old browser, plain http): the hex stays readable.
                return;
            }
            // A slow earlier write must not bring "Copied" back after a later tap already cleared it.
            if (tap < lastConfirmedTap) {
                return;
            }
            lastConfirmedTap = tap;
            label.textContent = "Copied";
            status.textContent = announcement;
            clearTimeout(resetTimer);
            resetTimer = setTimeout(() => {
                label.textContent = hex;
                // Emptied so the same colour is announced again next time, but only while the
                // message is still ours: another colour copied since must keep its announcement.
                if (status.textContent === announcement) {
                    status.textContent = "";
                }
            }, COPIED_MS);
        });
    }
})();
