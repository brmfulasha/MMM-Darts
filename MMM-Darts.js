Module.register("MMM-Darts", {

    defaults: {
        tournamentId: "10873",
        updateInterval: 60000,
        maxMatches: 10,
        header: "PDC World Darts Championship"
    },

    // ==========================================
    // START MODULE
    // ==========================================

    start() {

        console.log("[MMM-Darts] Starting module");

        this.loaded = false;
        this.matches = [];
        this.error = null;

        // Request initial tournament data
        this.sendSocketNotification(
            "DARTS_CONFIG",
            this.config
        );

        // Automatically refresh tournament data
        const interval = Math.max(
            10000,
            Number(this.config.updateInterval) || 60000
        );

        this.refreshTimer = setInterval(() => {

            console.log("[MMM-Darts] Refreshing data");

            this.sendSocketNotification(
                "DARTS_REFRESH"
            );

        }, interval);

    },

    // ==========================================
    // STYLES
    // ==========================================

    getStyles() {
        return ["darts.css"];
    },

    // ==========================================
    // FORMAT LOCAL TIME
    // ==========================================

    formatLocalTime(startDate, startTime) {

        if (!startDate || !startTime) {
            return "";
        }

        try {

            const timeString = String(startTime);

            const dateString = String(startDate);

            const hasTimezone =
                /Z$|[+-]\d{2}:\d{2}$/.test(timeString);

            const date = new Date(
                `${dateString}T${timeString}${
                    hasTimezone ? "" : "Z"
                }`
            );

            if (isNaN(date.getTime())) {
                return "";
            }

            return date.toLocaleTimeString([], {
                hour: "numeric",
                minute: "2-digit"
            });

        } catch (error) {

            console.error(
                "[MMM-Darts] Time formatting error:",
                error
            );

            return "";
        }

    },

    // ==========================================
    // RECEIVE BACKEND DATA
    // ==========================================

    socketNotificationReceived(notification, payload) {

        if (notification === "DARTS_DATA") {

            console.log(
                "[MMM-Darts] Data received:",
                payload
            );

            if (Array.isArray(payload)) {

                this.matches = payload;
                this.error = null;

            } else {

                console.error(
                    "[MMM-Darts] Invalid API response:",
                    payload
                );

                this.matches = [];

                this.error =
                    "Invalid tournament data received";

            }

            this.loaded = true;

            this.updateDom(500);

        }

        if (notification === "DARTS_ERROR") {

            console.error(
                "[MMM-Darts] API error:",
                payload
            );

            this.error = String(
                payload || "Unknown API error"
            );

            // Preserve previously loaded matches
            this.loaded = true;

            this.updateDom(500);

        }

    },

    // ==========================================
    // FORMAT PLAYER NAME
    // ==========================================

    getPlayerName(player) {

        if (!player) {
            return "TBD";
        }

        if (typeof player === "string") {
            return player;
        }

        if (typeof player === "object") {

            return (
                player.name ||
                player.fullName ||
                player.playerName ||
                (
                    player.firstName &&
                    player.lastName
                        ? `${player.firstName} ${player.lastName}`
                        : null
                ) ||
                "TBD"
            );

        }

        return String(player);

    },

    // ==========================================
    // FORMAT MATCH STATUS
    // ==========================================

    getMatchStatus(match) {

        const status =
            match.status ||
            match.matchStatus ||
            match.state ||
            "";

        if (typeof status === "object") {
            return status.name || "";
        }

        return String(status);

    },

    // ==========================================
    // CREATE MATCH ROW
    // ==========================================

    createMatchRow(match) {

        const row = document.createElement("div");

        row.className = "darts-match";

        // Match players
        const player1 = this.getPlayerName(
            match.player1 ||
            match.homePlayer ||
            match.playerOne ||
            match.home
        );

        const player2 = this.getPlayerName(
            match.player2 ||
            match.awayPlayer ||
            match.playerTwo ||
            match.away
        );

        // Scores
        const score1 =
            match.score1 ??
            match.homeScore ??
            match.player1Score ??
            match.homeSets ??
            "";

        const score2 =
            match.score2 ??
            match.awayScore ??
            match.player2Score ??
            match.awaySets ??
            "";

        // Match date/time
        const startDate =
            match.startDate ||
            match.date ||
            "";

        const startTime =
            match.startTime ||
            match.time ||
            "";

        const localTime = this.formatLocalTime(
            startDate,
            startTime
        );

        // Match status
        const status = this.getMatchStatus(match);

        // --------------------------------------
        // MATCH HEADER
        // --------------------------------------

        const matchHeader =
            document.createElement("div");

        matchHeader.className = "darts-match-header";

        const round =
            match.round ||
            match.roundName ||
            "";

        const roundLabel =
            typeof round === "object"
                ? round.name || ""
                : String(round);

        matchHeader.textContent = roundLabel;

        row.appendChild(matchHeader);

        // --------------------------------------
        // PLAYER 1
        // --------------------------------------

        const playerRow1 =
            document.createElement("div");

        playerRow1.className = "darts-player";

        const playerName1 =
            document.createElement("span");

        playerName1.className = "darts-player-name";

        playerName1.textContent = player1;

        const playerScore1 =
            document.createElement("span");

        playerScore1.className = "darts-score";

        playerScore1.textContent = score1;

        playerRow1.appendChild(playerName1);
        playerRow1.appendChild(playerScore1);

        row.appendChild(playerRow1);

        // --------------------------------------
        // PLAYER 2
        // --------------------------------------

        const playerRow2 =
            document.createElement("div");

        playerRow2.className = "darts-player";

        const playerName2 =
            document.createElement("span");

        playerName2.className = "darts-player-name";

        playerName2.textContent = player2;

        const playerScore2 =
            document.createElement("span");

        playerScore2.className = "darts-score";

        playerScore2.textContent = score2;

        playerRow2.appendChild(playerName2);
        playerRow2.appendChild(playerScore2);

        row.appendChild(playerRow2);

        // --------------------------------------
        // MATCH FOOTER
        // --------------------------------------

        const footer =
            document.createElement("div");

        footer.className = "darts-match-footer";

        const details = [];

        if (startDate) {
            details.push(String(startDate));
        }

        if (localTime) {
            details.push(localTime);
        }

        if (status) {
            details.push(status);
        }

        footer.textContent = details.join(" | ");

        row.appendChild(footer);

        return row;

    },

    // ==========================================
    // RENDER MODULE
    // ==========================================

    getDom() {

        const wrapper =
            document.createElement("div");

        wrapper.className = "MMM-Darts";

        // --------------------------------------
        // HEADER
        // --------------------------------------

        const header =
            document.createElement("div");

        header.className = "darts-header";

        header.textContent = this.config.header;

        wrapper.appendChild(header);

        // --------------------------------------
        // LOADING MESSAGE
        // --------------------------------------

        if (!this.loaded) {

            const loading =
                document.createElement("div");

            loading.className =
                "darts-loading dimmed";

            loading.textContent =
                "Loading darts fixtures...";

            wrapper.appendChild(loading);

            return wrapper;

        }

        // --------------------------------------
        // ERROR MESSAGE
        // --------------------------------------

        if (this.error) {

            const errorMessage =
                document.createElement("div");

            errorMessage.className = "darts-error";

            errorMessage.textContent =
                `Darts API: ${this.error}`;

            wrapper.appendChild(errorMessage);

        }

        // --------------------------------------
        // NO MATCHES AVAILABLE
        // --------------------------------------

        if (
            !Array.isArray(this.matches) ||
            this.matches.length === 0
        ) {

            const empty =
                document.createElement("div");

            empty.className =
                "darts-empty dimmed";

            empty.textContent = this.error
                ? "Unable to load fixtures"
                : "No matches currently available";

            wrapper.appendChild(empty);

            return wrapper;

        }

        // --------------------------------------
        // DISPLAY MATCHES
        // --------------------------------------

        const matchContainer =
            document.createElement("div");

        matchContainer.className = "darts-matches";

        const maxMatches = Math.max(
            0,
            Math.floor(
                Number(this.config.maxMatches) || 10
            )
        );

        const matches =
            this.matches.slice(0, maxMatches);

        matches.forEach((match) => {

            if (!match || typeof match !== "object") {
                return;
            }

            try {

                const matchRow =
                    this.createMatchRow(match);

                matchContainer.appendChild(matchRow);

            } catch (error) {

                console.error(
                    "[MMM-Darts] Match rendering error:",
                    error,
                    match
                );

            }

        });

        wrapper.appendChild(matchContainer);

        return wrapper;

    }

});
