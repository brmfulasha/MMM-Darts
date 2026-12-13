Module.register("MMM-Darts", {

    defaults: {
        tournamentId: "10873",
        updateInterval: 60000,
        maxMatches: 10,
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

    formatLocalTime(startDate, startTime) {

        if (!startDate || !startTime) {
            return "";
        }

        try {

            const date = new Date(
                `${startDate}T${startTime}Z`
            );

            return date.toLocaleTimeString([], {
                hour: "numeric",
                minute: "2-digit"
            });

        } catch (err) {

            return "";
        }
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

        wrapper.className = "MMM-Darts";

        // Header

        const header =
 
