async function loadCard() {

    const result =
        await chrome.storage.local.get(
            "card"
        );

    const card =
        result.card;

    if (!card)
        return;

    document.getElementById(
        "personName"
    ).value =
        card.personName || "";

    document.getElementById(
        "idCode"
    ).value =
        card.idCode || "";

    document.getElementById(
        "dateOfBirth"
    ).value =
        card.dateOfBirth || "";
}

chrome.action.setBadgeText({
    text: ""
});

loadCard();

setInterval(
    loadCard,
    1000
);
document
.getElementById("btnFill")
.addEventListener(
    "click",
    async () => {

        console.log("CLICK FILL");

        const [tab] =
            await chrome.tabs.query({
                active: true,
                currentWindow: true
            });

        console.log(tab);

        chrome.tabs.sendMessage(
            tab.id,
            {
                action: "fill"
            }
        );

    }
);