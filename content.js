console.log("CONTENT SCRIPT LOADED");

function normalizeKey(key) {

    return String(key || "")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");
}

function valueFromAliases(source, aliases) {

    if (!source)
        return "";

    const normalized = {};

    Object.keys(source).forEach(
        (key) => {
            normalized[normalizeKey(key)] = source[key];
        }
    );

    for (const alias of aliases) {
        const value =
            normalized[normalizeKey(alias)];

        if (
            value !== undefined &&
            value !== null &&
            value !== ""
        ) {
            return value;
        }
    }

    return "";
}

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

function fillByAliases(selectors, card, aliases) {

    const value =
        valueFromAliases(
            card,
            aliases
        );

    const selectorList =
        Array.isArray(selectors)
            ? selectors
            : [selectors];

    if (!value) {
        console.log(
            "AUTOFILL EMPTY VALUE",
            aliases
        );
    }

    selectorList.forEach(
        (selector) => setValue(
            selector,
            value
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

    const mappings = [
        {
            selectors: ["#txtID_CARD_NUMBER", "#idCode"],
            aliases: ["idCode", "idNumber", "cardNumber", "cccd", "id_card_number"]
        },
        {
            selectors: ["#txtOLD_ID_CARD_NUMBER", "#oldIdCode"],
            aliases: ["oldIdCode", "oldIdNumber", "cmnd", "old_id_code"]
        },
        {
            selectors: ["#txtFULLNAME", "#personName"],
            aliases: ["personName", "fullName", "name", "hoTen"]
        },
        {
            selectors: ["#txtBIRTH_DATE", "#dateOfBirth"],
            aliases: ["dateOfBirth", "birthDate", "dob", "ngaySinh"]
        },
        {
            selectors: ["#txtGENDER", "#gender"],
            aliases: ["gender", "sex", "gioiTinh"]
        },
        {
            selectors: ["#txtNATIONALITY", "#nationality"],
            aliases: ["nationality", "quocTich"]
        },
        {
            selectors: ["#txtETHNICITY", "#race"],
            aliases: ["race", "ethnicity", "nation", "danToc"]
        },
        {
            selectors: ["#txtRELIGION", "#religion"],
            aliases: ["religion", "tonGiao"]
        },
        {
            selectors: ["#txtORIGIN_PLACE", "#originPlace"],
            aliases: ["originPlace", "placeOfOrigin", "homeTown", "queQuan"]
        },
        {
            selectors: ["#txtRESIDENCE_PLACE", "#residencePlace"],
            aliases: ["residencePlace", "placeOfResidence", "address", "noiThuongTru"]
        },
        {
            selectors: ["#txtPERSONAL_IDENTIFICATION", "#personalIdentification"],
            aliases: ["personalIdentification", "identifyingCharacteristics", "dacDiemNhanDang"]
        },
        {
            selectors: ["#txtISSUE_DATE", "#issueDate"],
            aliases: ["issueDate", "dateOfIssue", "ngayCap"]
        },
        {
            selectors: ["#txtEXPIRY_DATE", "#expiryDate"],
            aliases: ["expiryDate", "dateOfExpiry", "expirationDate", "ngayHetHan"]
        },
        {
            selectors: ["#txtSPOUSE_NAME", "#wifeName"],
            aliases: ["wifeName", "spouseName", "husbandName", "voChong"]
        },
        {
            selectors: ["#txtFATHER_NAME", "#fatherName"],
            aliases: ["fatherName", "dadName", "tenBo"]
        },
        {
            selectors: ["#txtMOTHER_NAME", "#motherName"],
            aliases: ["motherName", "momName", "tenMe"]
        }
    ];

    mappings.forEach(
        (mapping) => fillByAliases(
            mapping.selectors,
            card,
            mapping.aliases
        )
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
