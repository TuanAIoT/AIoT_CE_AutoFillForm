importScripts(
    "libs/socket.io.min.js"
);

const DEFAULT_SERVER_URL =
    "http://192.168.5.1:8000";

let socket = null;
let currentServerUrl = DEFAULT_SERVER_URL;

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

async function setConnectionStatus(status) {

    await chrome.storage.local.set({
        connectionStatus: {
            status,
            serverUrl: currentServerUrl,
            updatedAt: new Date().toLocaleString()
        }
    });
}

function disconnectSocket() {

    if (!socket)
        return;

    socket.removeAllListeners();
    socket.disconnect();
    socket = null;
}

async function connectSocket(serverUrl) {

    currentServerUrl =
        normalizeServerUrl(serverUrl);

    disconnectSocket();

    await chrome.storage.local.set({
        serverUrl: currentServerUrl
    });

    await setConnectionStatus("connecting");

    console.log(
        "Connecting socket",
        currentServerUrl
    );

    socket =
        io(
            currentServerUrl,
            {
                transports: [
                    "websocket",
                    "polling"
                ],
                reconnection: true
            }
        );

    socket.on(
        "connect",
        async () => {

            console.log(
                "SOCKET CONNECTED",
                currentServerUrl
            );

            await setConnectionStatus("connected");

        }
    );

    socket.on(
        "disconnect",
        async () => {

            console.log(
                "SOCKET DISCONNECTED",
                currentServerUrl
            );

            await setConnectionStatus("disconnected");

        }
    );

    socket.on(
        "connect_error",
        async (error) => {

            console.log(
                "SOCKET CONNECT ERROR",
                error && error.message
            );

            await setConnectionStatus("error");

        }
    );

    socket.on(
        "/info",
        async (data) => {

            console.log(
                "INFO",
                data
            );

            await chrome.storage.local.set({
                deviceInfo: data,
                deviceInfoUpdatedAt: new Date().toLocaleString()
            });

        }
    );

    socket.on(
        "/event",
        async (data) => {

            console.log(
                "EVENT",
                data
            );

            if (data.id === 1) {

                const resetAt =
                    new Date().toLocaleString();

                await chrome.storage.local.remove([
                    "card",
                    "lastAutofillLog"
                ]);

                await chrome.storage.local.set({
                    cardResetAt: resetAt,
                    lastReaderEvent: {
                        id: data.id,
                        message: data.message || "",
                        receivedAt: resetAt
                    }
                });

                chrome.action.setBadgeText({
                    text: ""
                });

                console.log(
                    "CARD RESET BY EVENT ID 1",
                    data
                );

                return;
            }

            if (data.id === 2) {

                const card = {
                    ...data.data,
                    readTime: new Date().toLocaleString()
                };

                await chrome.storage.local.set({
                    card: card,
                    lastReaderEvent: {
                        id: data.id,
                        receivedAt: card.readTime
                    }
                });

                chrome.action.setBadgeText({
                    text: "NEW"
                });

                chrome.action.setBadgeBackgroundColor({
                    color: "#FF0000"
                });

                console.log(
                    "CARD SAVED",
                    card
                );
            }

        }
    );
}

chrome.storage.onChanged.addListener(
    (changes, areaName) => {

        if (
            areaName !== "local" ||
            !changes.serverUrl
        ) {
            return;
        }

        const nextServerUrl =
            normalizeServerUrl(changes.serverUrl.newValue);

        if (nextServerUrl === currentServerUrl)
            return;

        connectSocket(nextServerUrl);

    }
);

chrome.runtime.onInstalled.addListener(
    async () => {

        const result =
            await chrome.storage.local.get("serverUrl");

        await connectSocket(result.serverUrl);

    }
);

chrome.runtime.onStartup.addListener(
    async () => {

        const result =
            await chrome.storage.local.get("serverUrl");

        await connectSocket(result.serverUrl);

    }
);

chrome.storage.local.get("serverUrl").then(
    (result) => connectSocket(result.serverUrl)
);
