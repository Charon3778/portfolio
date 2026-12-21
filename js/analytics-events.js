"use strict";

document.addEventListener("click", function (event) {
    const element = event.target.closest("[data-event]");

    if (!element) {
        return;
    }

    const eventName = element.dataset.event;

    console.log("Analytics event:", eventName);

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
                event_name: eventName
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
