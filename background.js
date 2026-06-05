importScripts(
    "libs/socket.io.min.js"
);

console.log(
    "Background Started"
);

const socket =
    io(
        "http://192.168.5.1:8000",
        {
            transports: [
                "websocket",
                "polling"
            ]
        }
    );

socket.on(
    "connect",
    () => {

        console.log(
            "SOCKET CONNECTED"
        );

    }
);

socket.on(
    "disconnect",
    () => {

        console.log(
            "SOCKET DISCONNECTED"
        );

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
            deviceInfo: data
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

        if (data.id === 2) {

            const card = {
                ...data.data,
                readTime: new Date().toLocaleString()
            };

            await chrome.storage.local.set({
                card: card
            });

            // Hiện badge NEW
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