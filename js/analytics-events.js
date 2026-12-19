"use strict";

document.addEventListener("click", function (event) {
    const element = event.target.closest("[data-event]");

    if (!element) {
        return;
    }

    const eventName = element.dataset.event;

    console.log("Analytics event:", eventName);
});