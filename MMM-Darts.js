Module.register("MMM-Darts", {

    defaults: {
        tournamentId: "10873",
        updateInterval: 60000,
        maxMatches: 10,
        showCompleted: true,
        showScheduled: true,
        showLiveOnly: false
    },

    start() {

        this.loaded = false;
        this.matches = [];

        this.sendSocketNotification("DARTS_CONFIG", this.config);

        setInterval(() => {
            this.sendSocketNotification("DARTS_REFRESH");
        }, this.config.updateInterval);
    },

    getStyles() {
        return ["darts.css"];
    },

    socketNotificationReceived(notification, payload) {

        if (notification === "DARTS_DATA") {
            this.matches = payload;
            this.loaded = true;
            this.updateDom(500);
        }
    },

    getDom() {

        const wrapper = document.createElement("div");
        wrapper.className = "MMM-Darts";

        if (!this.loaded) {
            wrapper.innerHTML = "Loading darts...";
            return wrapper;
        }

        if (!this.matches.length) {
            wrapper.innerHTML = "No matches found.";
            return wrapper;
        }

        this.matches.slice(0, this.config.maxMatches).forEach(match => {

            const row = document.createElement("div");
            row.className = "match";

            if (
                match.status &&
                match.status.toLowerCase().includes("live")
            ) {
                row.classList.add("live");
            }

            const players =
                document.createElement("div");

            players.className = "players";

            players.innerHTML =
                `${match.player1}
                 <span class="score">${match.score1}</span>
                 -
                 <span class="score">${match.score2}</span>
                 ${match.player2}`;

            const round =
                document.createElement("div");

            round.className = "round";
            round.innerHTML =
                `${match.round} • ${match.status}`;

            row.appendChild(players);
            row.appendChild(round);

            wrapper.appendChild(row);
        });

        return wrapper;
    }
});
