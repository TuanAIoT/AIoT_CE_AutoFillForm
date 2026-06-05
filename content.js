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

function dispatchValueEvents(el) {

    el.dispatchEvent(
        new Event(
            "input",
            {
                bubbles: true
            }
        )
    );

    el.dispatchEvent(
        new Event(
            "change",
            {
                bubbles: true
            }
        )
    );
}

function setNativeValue(el, value) {

    const prototype =
        Object.getPrototypeOf(el);

    const descriptor =
        Object.getOwnPropertyDescriptor(
            prototype,
            "value"
        );

    if (descriptor && descriptor.set) {
        descriptor.set.call(
            el,
            value
        );
        return;
    }

    el.value =
        value;
}

function setSelectValue(el, value) {

    const normalizedValue =
        normalizeKey(value);

    const option =
        Array.from(el.options).find(
            (item) =>
                normalizeKey(item.value) === normalizedValue ||
                normalizeKey(item.textContent) === normalizedValue
        );

    if (option) {
        el.value =
            option.value;
    } else {
        el.value =
            value;
    }
}

function setSelect2Display(el, value) {

    el.title =
        value;

    const clearButton =
        el.querySelector(".select2-selection__clear");

    el.textContent =
        value;

    if (clearButton) {
        el.prepend(clearButton);
    }

    dispatchValueEvents(el);
}

function setElementValue(el, value, type) {

    if (!el || value === "")
        return;

    el.focus();

    if (type === "select2") {
        setSelect2Display(
            el,
            value
        );
        return;
    }

    if (el instanceof HTMLSelectElement) {
        setSelectValue(
            el,
            value
        );
        dispatchValueEvents(el);
        return;
    }

    if (
        el instanceof HTMLInputElement ||
        el instanceof HTMLTextAreaElement
    ) {
        setNativeValue(
            el,
            value
        );
        dispatchValueEvents(el);
        return;
    }

    if (el.isContentEditable) {
        el.textContent =
            value;
        dispatchValueEvents(el);
        return;
    }

    el.textContent =
        value;

    dispatchValueEvents(el);
}

function findElements(selector) {

    try {
        return Array.from(
            document.querySelectorAll(selector)
        );
    } catch (error) {
        console.log(
            "AUTOFILL INVALID SELECTOR",
            selector,
            error.message
        );
        return [];
    }
}

function fillSelector(selectorConfig, value) {

    const config =
        typeof selectorConfig === "string"
            ? {
                selector: selectorConfig
            }
            : selectorConfig;

    if (!config || !config.selector)
        return 0;

    const elements =
        findElements(config.selector);

    elements.forEach(
        (el) => setElementValue(
            el,
            value,
            config.type
        )
    );

    return elements.length;
}

function mergeMappings(profileMappings, customMappings) {

    return {
        ...(profileMappings || {}),
        ...(customMappings || {})
    };
}

async function autofill() {

    const result =
        await chrome.storage.local.get([
            "card",
            "mappingProfile",
            "customMappings"
        ]);

    const card =
        result.card;

    if (!card)
        return;

    const profiles =
        AIOT_AUTOFILL.mappingProfiles;

    const aliasesByField =
        AIOT_AUTOFILL.cardFieldAliases;

    const profileId =
        result.mappingProfile || "default";

    const baseProfile =
        profiles[profileId] || profiles.default;

    const mappings =
        profileId === "custom"
            ? mergeMappings(
                profiles.default.mappings,
                result.customMappings
            )
            : baseProfile.mappings;

    console.log(
        "Fill Card",
        {
            profileId,
            card,
            mappings
        }
    );

    const log = {
        profileId,
        filledAt: new Date().toLocaleString(),
        totalCount: Object.keys(mappings).length,
        successCount: 0,
        emptyFields: [],
        noTargetFields: [],
        successFields: []
    };

    Object.entries(mappings).forEach(
        ([field, selectors]) => {

            const value =
                valueFromAliases(
                    card,
                    aliasesByField[field] || [field]
                );

            if (!value) {
                log.emptyFields.push(field);
                console.log(
                    "AUTOFILL EMPTY VALUE",
                    field
                );
                return;
            }

            const selectorList =
                Array.isArray(selectors)
                    ? selectors
                    : [selectors];

            let matchedCount = 0;

            selectorList.forEach(
                (selectorConfig) => {
                    matchedCount +=
                        fillSelector(
                            selectorConfig,
                            String(value)
                        );
                }
            );

            if (!matchedCount) {
                log.noTargetFields.push(
                    {
                        field,
                        selectors: selectorList
                    }
                );
                console.log(
                    "AUTOFILL NO TARGET",
                    field,
                    selectorList
                );
                return;
            }

            log.successCount += 1;
            log.successFields.push(
                {
                    field,
                    value,
                    matchedCount
                }
            );

            console.log(
                "AUTOFILL SUCCESS",
                field,
                {
                    value,
                    matchedCount
                }
            );

        }
    );

    console.log(
        "AUTOFILL SUMMARY",
        log
    );

    await chrome.storage.local.set({
        lastAutofillLog: log
    });
}

chrome.runtime.onMessage.addListener(
    (message) => {

        console.log(
            "MESSAGE RECEIVED",
            message
        );

        if (message.action === "fill") {
            autofill();
        }

    }
);
