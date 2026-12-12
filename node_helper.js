const NodeHelper = require("node_helper");
const DartsApi = require("./darts-api");

module.exports = NodeHelper.create({

    start() {

        this.api = new DartsApi();
        this.config = null;
    },

    socketNotificationReceived(notification, payload) {

        if (notification === "DARTS_CONFIG") {

            this.config = payload;
            this.loadData();
        }

        if (notification === "DARTS_REFRESH") {

            this.loadData();
        }
    },

    async loadData() {

        try {

            const matches =
                await this.api.getTournamentFixtures(
                    this.config.tournamentId
                );

            this.sendSocketNotification(
                "DARTS_DATA",
                matches
            );

        } catch (error) {

            console.error(
                "[MMM-Darts] API Error:",
                error.message
            );
        }
    }
});