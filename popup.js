const DEFAULT_SERVER_URL =
    "http://192.168.5.1:8000";

const deviceTypePresets = [
    {
        id: "EA09",
        name: "EA09",
        serverUrl: "http://192.168.5.1:8000"
    },
    {
        id: "EA09N",
        name: "EA09N",
        serverUrl: "http://127.0.0.1"
    },
    {
        id: "E4",
        name: "E4",
        serverUrl: "https://192.168.5.1:8000"
    }
];

const compactCardFieldIds = new Set([
    "idCode",
    "oldIdCode",
    "dateOfBirth",
    "gender",
    "nationality",
    "race",
    "religion",
    "issueDate",
    "expiryDate"
]);

const cardFields = [
    {
        id: "idCode",
        label: "Số CCCD",
        aliases: ["idCode", "idNumber", "cardNumber", "cccd", "id_card_number"]
    },
    {
        id: "oldIdCode",
        label: "Số CMND",
        aliases: ["oldIdCode", "oldIdNumber", "cmnd", "old_id_code"]
    },
    {
        id: "personName",
        label: "Họ và tên",
        aliases: ["personName", "fullName", "name", "hoTen"]
    },
    {
        id: "dateOfBirth",
        label: "Ngày sinh",
        aliases: ["dateOfBirth", "birthDate", "dob", "ngaySinh"]
    },
    {
        id: "gender",
        label: "Giới tính",
        aliases: ["gender", "sex", "gioiTinh"]
    },
    {
        id: "nationality",
        label: "Quốc tịch",
        aliases: ["nationality", "quocTich"]
    },
    {
        id: "race",
        label: "Dân tộc",
        aliases: ["race", "ethnicity", "nation", "danToc"]
    },
    {
        id: "religion",
        label: "Tôn giáo",
        aliases: ["religion", "tonGiao"]
    },
    {
        id: "originPlace",
        label: "Quê quán",
        aliases: ["originPlace", "placeOfOrigin", "homeTown", "queQuan"]
    },
    {
        id: "residencePlace",
        label: "Nơi thường trú",
        aliases: ["residencePlace", "placeOfResidence", "address", "noiThuongTru"]
    },
    {
        id: "personalIdentification",
        label: "Đặc điểm nhận dạng",
        aliases: ["personalIdentification", "identifyingCharacteristics", "dacDiemNhanDang"]
    },
    {
        id: "issueDate",
        label: "Ngày cấp",
        aliases: ["issueDate", "dateOfIssue", "ngayCap"]
    },
    {
        id: "expiryDate",
        label: "Ngày hết hạn",
        aliases: ["expiryDate", "dateOfExpiry", "expirationDate", "ngayHetHan"]
    },
    {
        id: "wifeName",
        label: "Tên vợ/chồng",
        aliases: ["wifeName", "spouseName", "husbandName", "voChong"]
    },
    {
        id: "fatherName",
        label: "Tên bố",
        aliases: ["fatherName", "dadName", "tenBo"]
    },
    {
        id: "motherName",
        label: "Tên mẹ",
        aliases: ["motherName", "momName", "tenMe"]
    }
];

const deviceFields = [
    {
        id: "serial_device",
        label: "Serial Device",
        aliases: ["serial_device", "serialDevice", "deviceSerial", "serial"]
    },
    {
        id: "serial_nfc",
        label: "Serial NFC",
        aliases: ["serial_nfc", "serialNfc", "serialNFC", "nfcSerial"]
    },
    {
        id: "version",
        label: "Version",
        aliases: ["version", "deviceVersion"]
    },
    {
        id: "version_api",
        label: "Version API",
        aliases: ["version_api", "versionApi", "versionAPI", "apiVersion"]
    },
    {
        id: "date",
        label: "Date",
        aliases: ["date", "time", "deviceDate"]
    }
];

let selectedDeviceIndex = 0;
let saveServerTimer = null;

function mappingProfiles() {

    return AIOT_AUTOFILL.mappingProfiles;
}

function cardFieldLabel(fieldId) {

    const field =
        cardFields.find(
            (item) => item.id === fieldId
        );

    return field
        ? field.label
        : fieldId;
}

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

function createField(container, field, options = {}) {

    const row =
        document.createElement("div");

    row.className =
        options.compact ? "compact-field" : "field";

    const label =
        document.createElement("label");

    label.htmlFor =
        field.id;

    label.textContent =
        field.label;

    const input =
        document.createElement(options.multiline ? "textarea" : "input");

    input.id =
        field.id;

    input.readOnly =
        true;

    row.append(label, input);
    container.appendChild(row);
}

function renderStaticFields() {

    const compactCardContainer =
        document.getElementById("compactCardFields");

    const cardContainer =
        document.getElementById("cardFields");

    const deviceContainer =
        document.getElementById("deviceFields");

    cardFields.forEach(
        (field) => {

            const isCompact =
                compactCardFieldIds.has(field.id);

            createField(
                isCompact ? compactCardContainer : cardContainer,
                field,
                {
                    compact: isCompact,
                    multiline: [
                        "originPlace",
                        "residencePlace",
                        "personalIdentification"
                    ].includes(field.id)
                }
            );

        }
    );

    deviceFields.forEach(
        (field) => createField(
            deviceContainer,
            field
        )
    );

    renderMappingProfiles();
    renderDeviceTypePresets();
}

function renderDeviceTypePresets() {

    const select =
        document.getElementById("deviceTypePreset");

    if (!select)
        return;

    select.innerHTML =
        "";

    deviceTypePresets.forEach(
        (preset) => {
            const option =
                document.createElement("option");

            option.value =
                preset.id;

            option.textContent =
                `${preset.name} - ${preset.serverUrl}`;

            select.appendChild(option);
        }
    );

    const customOption =
        document.createElement("option");

    customOption.value =
        "custom";

    customOption.textContent =
        "Tùy chỉnh";

    select.appendChild(customOption);
}

function presetIdFromServerUrl(serverUrl) {

    const normalized =
        normalizeServerUrl(serverUrl);

    const preset =
        deviceTypePresets.find(
            (item) => item.serverUrl === normalized
        );

    return preset
        ? preset.id
        : "custom";
}

function renderMappingProfiles() {

    const select =
        document.getElementById("mappingProfile");

    if (!select)
        return;

    select.innerHTML =
        "";

    Object.entries(mappingProfiles()).forEach(
        ([id, profile]) => {
            const option =
                document.createElement("option");

            option.value =
                id;

            option.textContent =
                profile.name;

            select.appendChild(option);
        }
    );

    const customOption =
        document.createElement("option");

    customOption.value =
        "custom";

    customOption.textContent =
        "Custom";

    select.appendChild(customOption);
}

function setFieldValue(id, value) {

    const el =
        document.getElementById(id);

    if (!el)
        return;

    el.value =
        value || "";
}

function normalizeDevices(deviceInfo, serverUrl) {

    if (!deviceInfo)
        return [];

    const candidates = [
        deviceInfo.devices,
        deviceInfo.deviceList,
        deviceInfo.list,
        deviceInfo.data,
        deviceInfo
    ];

    for (const candidate of candidates) {
        if (Array.isArray(candidate)) {
            return candidate.map(
                (device) => ({
                    ...device,
                    serverUrl: valueFromAliases(
                        device,
                        ["serverUrl", "server", "address", "url"]
                    ) || serverUrl
                })
            );
        }
    }

    if (typeof deviceInfo === "object") {
        return [
            {
                ...deviceInfo,
                serverUrl: valueFromAliases(
                    deviceInfo,
                    ["serverUrl", "server", "address", "url"]
                ) || serverUrl
            }
        ];
    }

    return [];
}

function deviceLabel(device, index) {

    return valueFromAliases(
        device,
        ["type", "deviceType", "loaiThietBi", "name", "model", "serial_device"]
    ) || `Thiết bị ${index + 1}`;
}

function renderDeviceList(devices) {

    const select =
        document.getElementById("deviceList");

    select.innerHTML =
        "";

    if (!devices.length) {
        const option =
            document.createElement("option");

        option.value =
            "";

        option.textContent =
            "Chưa có thông tin thiết bị";

        select.appendChild(option);
        return;
    }

    devices.forEach(
        (device, index) => {
            const option =
                document.createElement("option");

            option.value =
                String(index);

            option.textContent =
                deviceLabel(device, index);

            select.appendChild(option);
        }
    );

    if (selectedDeviceIndex >= devices.length) {
        selectedDeviceIndex = 0;
    }

    select.value =
        String(selectedDeviceIndex);
}

function loadDevice(device) {

    deviceFields.forEach(
        (field) => setFieldValue(
            field.id,
            valueFromAliases(device, field.aliases)
        )
    );
}

function normalizeServerUrl(value) {

    const serverUrl =
        String(value || "").trim();

    if (!serverUrl)
        return DEFAULT_SERVER_URL;

    if (
        serverUrl.startsWith("http://") ||
        serverUrl.startsWith("https://")
    ) {
        return serverUrl;
    }

    return `http://${serverUrl}`;
}

async function saveServerUrl(serverUrl) {

    await chrome.storage.local.set({
        serverUrl: normalizeServerUrl(serverUrl)
    });
}

async function loadState() {

    const result =
        await chrome.storage.local.get([
            "card",
            "deviceInfo",
            "deviceInfoUpdatedAt",
            "serverUrl",
            "connectionStatus",
            "mappingProfile",
            "customMappings",
            "lastAutofillLog",
            "cardResetAt"
        ]);

    const card =
        result.card || {};

    cardFields.forEach(
        (field) => setFieldValue(
            field.id,
            valueFromAliases(card, field.aliases)
        )
    );

    const serverInput =
        document.getElementById("serverUrl");

    if (document.activeElement !== serverInput) {
        setFieldValue(
            "serverUrl",
            result.serverUrl || DEFAULT_SERVER_URL
        );
    }

    const connectionStatus =
        result.connectionStatus;

    document.getElementById("connectionStatus").textContent =
        connectionStatus
            ? `${connectionStatus.status}: ${connectionStatus.serverUrl}`
            : "Chưa có trạng thái kết nối";

    document.getElementById("updateTime").textContent =
        card.readTime
            ? `Thời gian đọc: ${card.readTime}`
            : result.cardResetAt
                ? `Đã reset dữ liệu: ${result.cardResetAt}`
            : result.deviceInfoUpdatedAt
                ? `Cập nhật thiết bị: ${result.deviceInfoUpdatedAt}`
                : "";

    const log =
        result.lastAutofillLog;

    document.getElementById("autofillLog").textContent =
        log
            ? `Điền gần nhất: ${log.successCount}/${log.totalCount} trường thành công lúc ${log.filledAt}`
            : "";

    const successLabels =
        (log?.successFields || []).map(
            (item) => cardFieldLabel(item.field)
        );

    const noTargetLabels =
        (log?.noTargetFields || []).map(
            (item) => cardFieldLabel(item.field)
        );

    document.getElementById("autofillLogDetail").textContent =
        log
            ? [
                successLabels.length
                    ? `Thành công: ${successLabels.join(", ")}`
                    : "",
                noTargetLabels.length
                    ? `Không tìm thấy ô: ${noTargetLabels.join(", ")}`
                    : ""
            ].filter(Boolean).join(" | ")
            : "";

    const devices =
        normalizeDevices(
            result.deviceInfo,
            result.serverUrl || DEFAULT_SERVER_URL
        );

    renderDeviceList(devices);
    loadDevice(devices[selectedDeviceIndex] || {});

    document.getElementById("deviceList").onchange =
        async (event) => {

            selectedDeviceIndex =
                Number(event.target.value || 0);

            const device =
                devices[selectedDeviceIndex] || {};

            loadDevice(device);

            const nextServerUrl =
                valueFromAliases(
                    device,
                    ["serverUrl", "server", "address", "url"]
                );

            if (nextServerUrl) {
                setFieldValue("serverUrl", nextServerUrl);
                await saveServerUrl(nextServerUrl);
            }

        };

    const mappingProfile =
        result.mappingProfile || "default";

    const deviceTypeSelect =
        document.getElementById("deviceTypePreset");

    if (deviceTypeSelect && document.activeElement !== deviceTypeSelect) {
        deviceTypeSelect.value =
            presetIdFromServerUrl(result.serverUrl || DEFAULT_SERVER_URL);
    }

    const mappingSelect =
        document.getElementById("mappingProfile");

    if (mappingSelect && document.activeElement !== mappingSelect) {
        mappingSelect.value =
            mappingProfile;
    }

    const customMappings =
        result.customMappings || mappingProfiles()[mappingProfile]?.mappings || {};

    const customMappingsInput =
        document.getElementById("customMappings");

    if (
        customMappingsInput &&
        document.activeElement !== customMappingsInput
    ) {
        customMappingsInput.value =
            JSON.stringify(
                customMappings,
                null,
                2
            );
    }
}

chrome.action.setBadgeText({
    text: ""
});

renderStaticFields();
loadState();

setInterval(
    loadState,
    1000
);

document
    .getElementById("btnConfig")
    .addEventListener(
        "click",
        () => {

            const cardSection =
                document.getElementById("cardSection");

            const configSection =
                document.getElementById("configSection");

            const isConfigVisible =
                configSection.classList.contains("active");

            cardSection.classList.toggle("active", isConfigVisible);
            configSection.classList.toggle("active", !isConfigVisible);

            document.getElementById("title").textContent =
                isConfigVisible
                    ? "Thông tin căn cước"
                    : "Cấu hình thiết bị";

        }
    );

document
    .getElementById("serverUrl")
    .addEventListener(
        "input",
        (event) => {

            clearTimeout(saveServerTimer);

            saveServerTimer =
                setTimeout(
                    () => saveServerUrl(event.target.value),
                    600
                );

        }
    );

document
    .getElementById("deviceTypePreset")
    .addEventListener(
        "change",
        async (event) => {

            const preset =
                deviceTypePresets.find(
                    (item) => item.id === event.target.value
                );

            if (!preset)
                return;

            setFieldValue(
                "serverUrl",
                preset.serverUrl
            );

            await saveServerUrl(preset.serverUrl);

        }
    );

document
    .getElementById("mappingProfile")
    .addEventListener(
        "change",
        async (event) => {

            const profileId =
                event.target.value;

            await chrome.storage.local.set({
                mappingProfile: profileId
            });

            if (profileId !== "custom") {
                document.getElementById("customMappings").value =
                    JSON.stringify(
                        mappingProfiles()[profileId].mappings,
                        null,
                        2
                    );
            }

        }
    );

document
    .getElementById("btnSaveMappings")
    .addEventListener(
        "click",
        async () => {

            const input =
                document.getElementById("customMappings");

            let parsed;

            try {
                parsed =
                    JSON.parse(input.value || "{}");
            } catch (error) {
                input.focus();
                alert("Mapping custom không phải JSON hợp lệ.");
                return;
            }

            await chrome.storage.local.set({
                mappingProfile: "custom",
                customMappings: parsed
            });

            document.getElementById("mappingProfile").value =
                "custom";

        }
    );

document
    .getElementById("serverUrl")
    .addEventListener(
        "blur",
        (event) => saveServerUrl(event.target.value)
    );

document
    .getElementById("btnFill")
    .addEventListener(
        "click",
        async () => {

            const [tab] =
                await chrome.tabs.query({
                    active: true,
                    currentWindow: true
                });

            if (!tab || !tab.id)
                return;

            chrome.tabs.sendMessage(
                tab.id,
                {
                    action: "fill"
                }
            );

        }
    );
