(() => {
    const COPIED_MS = 1000;

    const switcher = document.querySelector(".switch");
    const tabs = switcher.querySelectorAll('[role="tab"]');
    const stages = document.querySelectorAll(".stage");

    function showCharacter(name) {
        for (const stage of stages) {
            stage.hidden = stage.dataset.stage !== name;
        }
        for (const tab of tabs) {
            tab.setAttribute("aria-selected", String(tab.dataset.char === name));
        }
    }

    for (const tab of tabs) {
        tab.addEventListener("click", () => showCharacter(tab.dataset.char));
    }

    // The switch ships hidden so the page still shows both sheets without this script.
    switcher.hidden = false;
    showCharacter("walnut");

    const resetTimers = new WeakMap();

    for (const swatch of document.querySelectorAll(".swatch")) {
        swatch.addEventListener("click", async () => {
            const hex = swatch.dataset.hex;
            try {
                await navigator.clipboard.writeText(hex);
            } catch {
                // Clipboard is missing or refused (old browser, plain http): the hex stays readable.
                return;
            }
            const label = swatch.querySelector("code");
            label.textContent = "Copied";
            clearTimeout(resetTimers.get(swatch));
            resetTimers.set(
                swatch,
                setTimeout(() => {
                    label.textContent = hex;
                }, COPIED_MS),
            );
        });
    }
})();
