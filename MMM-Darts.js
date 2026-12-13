Module.register("MMM-Darts", {

    defaults: {
        tournamentId: "10873",
        updateInterval: 60000,
        maxMatches: 10,
        showCompleted: true,
        showScheduled: true,
        showLiveOnly: false,
        header: "PDC World Darts Championship"
    },

    start() {

        this.loaded = false;
        this.matches = [];

        this.sendSocketNotification(
            "DARTS_CONFIG",
            this.config
        );

        setInterval(() => {

            this.sendSocketNotification(
                "DARTS_REFRESH"
            );

        }, this.config.updateInterval);
    },

    getStyles() {
        return ["darts.css"];
    },

    getFlagEmoji(countryCode) {

        if (!countryCode) {
            return "🎯";
        }

        const flags = {
            "GB-ENG": "🏴",
            "GB-SCT": "🏴",
            "GB-WLS": "🏴",
            "GB-NIR": "🇬🇧",
            "NL": "🇳🇱",
            "BE": "🇧🇪",
            "DE": "🇩🇪",
            "AT": "🇦🇹",
            "IE": "🇮🇪",
            "US": "🇺🇸",
            "CA": "🇨🇦",
            "AU": "🇦🇺",
            "NZ": "🇳🇿",
            "SE": "🇸🇪",
            "NO": "🇳🇴",
            "DK": "🇩🇰",
            "FI": "🇫🇮",
            "PL": "🇵🇱"
        };

        return flags[countryCode] || "🎯";
    },

    socketNotificationReceived(
        notification,
        payload
    ) {

        if (notification === "DARTS_DATA") {

            this.matches = payload;
            this.loaded = true;

            this.updateDom(500);
        }
    },

    getDom() {

        const wrapper =
            document.createElement("div");

        wrapper.className =
            "MMM-Darts";

        // Header

        const header =
            document.createElement("div");

        header.className =
            "darts-header";

        header.innerHTML =
            this.config.header;

        wrapper.appendChild(header);

        // Divider

        const divider =
            document.createElement("div");

        divider.className =
            "darts-divider";

    