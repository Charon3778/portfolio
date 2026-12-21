"use strict";

document.addEventListener("click", function (event) {
    const element = event.target.closest("[data-event]");

    if (!element) {
        return;
    }

    const eventName = element.dataset.event;

    console.log("Analytics event:", eventName);

    if (window.location.origin === "http://127.0.0.1:8000") {
        fetch("http://127.0.0.1:8001/events", {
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
