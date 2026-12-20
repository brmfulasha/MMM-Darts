const NodeHelper = require("node_helper");
const DartsApi = require("./darts-api");

module.exports = NodeHelper.create({

    start() {
        console.log("[MMM-Darts] Node helper started");

        this.api = new DartsApi();
        this.config = null;
        this.loading = false;
    },

    socketNotificationReceived(notification, payload) {

        console.log(
            "[MMM-Darts] Notification received:",
            notification
        );

        if (notification === "DARTS_CONFIG") {

            this.config = payload;

            console.log(
                "[MMM-Darts] Configuration:",
                this.config
            );

            this.loadData();
        }

        if (notification === "DARTS_REFRESH") {

            if (!this.config) {
                console.warn(
                    "[MMM-Darts] Refresh skipped: no configuration"
                );
                return;
            }

            this.loadData();
        }
    },

    async loadData() {

        if (!this.config || !this.config.tournamentId) {

            console.error(
                "[MMM-Darts] Missing tournamentId"
            );

            this.sendSocketNotification(
                "DARTS_ERROR",
                "Missing tournament ID"
            );

            return;
        }

        if (this.loading) {
            console.log(
                "[MMM-Darts] Request already running"
            );
            return;
        }

        this.loading = true;

        try {

            console.log(
                "[MMM-Darts] Fetching tournament:",
                this.config.tournamentId
            );

            const matches =
                await this.api.getTournamentFixtures(
                    this.config.tournamentId
                );

            console.log(
                "[MMM-Darts] API response:",
                matches
            );

            if (!Array.isArray(matches)) {

                throw new Error(
                    "Expected an array of matches"
                );
            }

            console.log(
                "[MMM-Darts] Matches received:",
                matches.length
            );

            this.sendSocketNotification(
                "DARTS_DATA",
                matches
            );

        } catch (error) {

            console.error(
                "[MMM-Darts] API Error:",
                error
            );

            this.sendSocketNotification(
                "DARTS_ERROR",
                error.message || "Unknown API error"
            );

        } finally {

            this.loading = false;

        }
    }
});
