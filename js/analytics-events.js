"use strict";

// A per-browser preference for testing the live résumé without recording clicks.
const exclusionKey = "portfolio.skipResumeEvents";
function skipResumeEvents() {
    const mode = window.location.hash;
    try {
        if (mode === "#exclude-clicks") localStorage.setItem(exclusionKey, "1");
        if (mode === "#include-clicks") localStorage.removeItem(exclusionKey);
        if (mode === "#exclude-clicks" || mode === "#include-clicks") {
            history.replaceState(null, "", window.location.pathname + window.location.search);
        }
        return localStorage.getItem(exclusionKey) === "1";
    } catch {
        return mode === "#exclude-clicks";
    }
}

function showClickPreference() {
    const restoring = window.location.hash === "#include-clicks";
    const excluded = skipResumeEvents();
    let status = document.getElementById("click-preference");
    if (!status) {
        status = document.createElement("small");
        status.id = "click-preference";
        document.querySelector(".resume-actions")?.after(status);
    }
    status.textContent = excluded ? "Résumé click tracking is off in this browser." :
        restoring ? "Résumé click tracking is on." : "";
}
showClickPreference();
window.addEventListener("hashchange", showClickPreference);

document.addEventListener("click", function (event) {
    const element = event.target.closest("[data-event]");

    if (!element || skipResumeEvents()) {
        return;
    }

    const eventName = element.dataset.event;



    const origin = window.location.origin;
    const isLocal = origin === "http://127.0.0.1:8000";
    const isLive = origin === "https://joshuashollenberger.com" ||
        origin === "https://www.joshuashollenberger.com";

    if (isLocal || isLive) {
        const endpoint = isLocal
            ? "http://127.0.0.1:8001/events"
            : "https://portfolio-backend-two-puce-79.vercel.app/events";

        fetch(endpoint, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                event_name: isLocal ? "test_" + eventName : eventName
            }),
            keepalive: true
        })
            .then(response => {
                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}`);
                }
            })
            .catch(error => {
                console.error("Analytics failed:", error);
            });
    }
});
