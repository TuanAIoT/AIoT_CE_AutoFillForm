console.log("CONTENT SCRIPT LOADED");
function setValue(
    selector,
    value
) {

    const el =
        document.querySelector(
            selector
        );

    if (!el)
        return;

    el.focus();

    el.value =
        value;

    el.dispatchEvent(
        new Event(
            "input",
            {
                bubbles:true
            }
        )
    );

    el.dispatchEvent(
        new Event(
            "change",
            {
                bubbles:true
            }
        )
    );
}

async function autofill() {

    const result =
        await chrome.storage.local.get(
            "card"
        );

    const card =
        result.card;

    if (!card)
        return;

    console.log(
        "Fill Card",
        card
    );

    setValue(
        "#txtFULLNAME",
        card.personName
    );

    setValue(
        "#txtID_CARD_NUMBER",
        card.idCode
    );

    setValue(
        "#txtBIRTH_DATE",
        card.dateOfBirth
    );
}

chrome.runtime.onMessage.addListener(
    (message) => {
console.log(
            "MESSAGE RECEIVED",
            message
        );
        if (
            message.action ===
            "fill"
        ) {

            autofill();

        }

    }
);