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

    const latestTaps = new WeakMap();
    const resetTimers = new WeakMap();

    for (const swatch of document.querySelectorAll(".swatch")) {
        swatch.addEventListener("click", async () => {
            const hex = swatch.dataset.hex;
            const tap = Symbol();
            latestTaps.set(swatch, tap);
            try {
                await navigator.clipboard.writeText(hex);
            } catch {
                // Clipboard is missing or refused (old browser, plain http): the hex stays readable.
                return;
            }
            // A slow earlier write must not bring "Copied" back after a later tap already cleared it.
            if (latestTaps.get(swatch) !== tap) {
                return;
            }
            const label = swatch.querySelector("code");
            label.textContent = "Copied";
            status.textContent = `Copied ${hex}`;
            clearTimeout(resetTimers.get(swatch));
            resetTimers.set(
                swatch,
                setTimeout(() => {
                    label.textContent = hex;
                    // Emptied so copying the same colour again is announced again.
                    status.textContent = "";
                }, COPIED_MS),
            );
        });
    }
})();
