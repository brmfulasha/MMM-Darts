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

        this.sendSocketNotification(
            "DARTS_CONFIG",
            this.config
        );

        const interval = Math.max(
            10000,
            Number(this.config.updateInterval) || 60000
        );

        this.refreshTimer = setInterval(() => {

            this.sendSocketNotification("DARTS_REFRESH");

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

        const time = String(startTime);
        const date = String(startDate);

        const hasTimezone =
            /Z$|[+-]\d{2}:\d{2}$/.test(time);

        const parsed = new Date(
            `${date}T${time}${hasTimezone ? "" : "Z"}`
        );

        if (isNaN(parsed.getTime())) {
            return "";
        }

        return parsed.toLocaleTimeString([], {
            hour: "numeric",
            minute: "2-digit"
        });
    },

    // ==========================================
    // RECEIVE DATA
    // ==========================================

    socketNotificationReceived(notification, payload) {

        if (notification === "DARTS_DATA") {

            console.log("[MMM-Darts] Data:", payload);

            if (Array.isArray(payload)) {
                this.matches = payload;
                this.error = null;
            } else {
                this.matches = [];
                this.error = "Invalid tournament data";
            }

            this.loaded = true;
            this.updateDom(500);
        }

        if (notification === "DARTS_ERROR") {

            console.error("[MMM-Darts]", payload);

            this.error = String(
                payload || "Unknown API error"
            );

            this.loaded = true;
            this.updateDom(500);
        }
    },

    // ==========================================
    // PLAYER NAME
    // ==========================================

    getPlayerName(player) {

        if (!player) return "TBD";

        if (typeof player === "string") {
            return player;
        }

        if (typeof player === "object") {

            return (
                player.name ||
                player.fullName ||
                player.playerName ||
                [player.firstName, player.lastName]
                    .filter(Boolean)
                    .join(" ") ||
                "TBD"
            );
        }

        return String(player);
    },

    // ==========================================
    // MATCH STATUS
    // ==========================================

    getMatchStatus(match) {

        const status =
            match.status ??
            match.matchStatus ??
            match.state ??
            "";

        if (status && typeof status === "object") {
            return String(status.name || "");
        }

        return String(status);
    },

    // ==========================================
    // CHECK FINISHED MATCH
    // ==========================================

    isMatchFinished(match) {

        const status = this.getMatchStatus(match)
            .trim()
            .toLowerCase();

        return [
            "final",
            "finished",
            "completed",
            "complete",
            "ended",
            "ft"
        ].includes(status);
    },

    // ==========================================
    // DETERMINE WINNER
    // ==========================================

    getWinner(match, score1, score2) {

        if (!this.isMatchFinished(match)) {
            return 0;
        }

        // Only compare completed matches with
        // valid numeric scores.

        if (
            score1 === "" ||
            score2 === "" ||
            score1 === null ||
            score2 === null ||
            score1 === undefined ||
            score2 === undefined
        ) {
            return 0;
        }

        const s1 = Number(score1);
        const s2 = Number(score2);

        if (!Number.isFinite(s1) ||
            !Number.isFinite(s2)) {
            return 0;
        }

        if (s1 > s2) return 1;
        if (s2 > s1) return 2;

        return 0;
    },

    // ==========================================
    // CREATE PLAYER ROW
    // ==========================================

    createPlayerRow(name, score, result) {

        const row = document.createElement("div");

        row.className = "darts-player";

        if (result === "winner") {
            row.classList.add("winner");
        }

        if (result === "loser") {
            row.classList.add("loser");
        }

        const playerName =
            document.createElement("span");

        playerName.className = "darts-player-name";
        playerName.textContent = name;

        const playerScore =
            document.createElement("span");

        playerScore.className = "darts-score";
        playerScore.textContent = score;

        row.appendChild(playerName);
        row.appendChild(playerScore);

        return row;
    },

    // ==========================================
    // CREATE MATCH
    // ==========================================

    createMatchRow(match) {

        const row = document.createElement("div");

        row.className = "darts-match";

        // Players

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

        // Winner

        const winner = this.getWinner(
            match,
            score1,
            score2
        );

        let result1 = "";
        let result2 = "";

        if (winner === 1) {
            result1 = "winner";
            result2 = "loser";
        }

        if (winner === 2) {
            result1 = "loser";
            result2 = "winner";
        }

        // Player 1

        row.appendChild(
            this.createPlayerRow(
                player1,
                score1,
                result1
            )
        );

        // Player 2

        row.appendChild(
            this.createPlayerRow(
                player2,
                score2,
                result2
            )
        );

        // ======================================
        // MATCH FOOTER
        // ======================================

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

        const status = this.getMatchStatus(match);

        const details = [];

        if (localTime) {
            details.push(localTime);
        }

        if (status) {
            details.push(status);
        }

        if (details.length) {

            const footer =
                document.createElement("div");

            footer.className = "darts-match-footer";

            footer.textContent = details.join(" | ");

            row.appendChild(footer);
        }

        return row;
    },

    // ==========================================
    // GET ROUND NAME
    // ==========================================

    getRoundName(match) {

        const round =
            match.round ??
            match.roundName ??
            "Other Matches";

        if (round && typeof round === "object") {

            return String(
                round.name ||
                round.roundName ||
                "Other Matches"
            );
        }

        return String(round || "Other Matches");
    },

    // ==========================================
    // RENDER MODULE
    // ==========================================

    getDom() {

        const wrapper =
            document.createElement("div");

        wrapper.className = "MMM-Darts";

        // Tournament Header

        const header =
            document.createElement("div");

        header.className = "darts-header";
        header.textContent = this.config.header;

        wrapper.appendChild(header);

        // Loading

        if (!this.loaded) {

            const loading =
                document.createElement("div");

            loading.className = "darts-loading";
            loading.textContent = "Loading darts...";

            wrapper.appendChild(loading);

            return wrapper;
        }

        // Error

        if (this.error) {

            const error =
                document.createElement("div");

            error.className = "darts-error";
            error.textContent = this.error;

            wrapper.appendChild(error);
        }

        // No Matches

        if (!this.matches.length) {

            const empty =
                document.createElement("div");

            empty.className = "darts-empty";

            empty.textContent = this.error
                ? "Unable to load fixtures"
                : "No matches available";

            wrapper.appendChild(empty);

            return wrapper;
        }

        // ======================================
        // MATCH CONTAINER
        // ======================================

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

        // ======================================
        // GROUP MATCHES BY ROUND
        // ======================================

        const groupedMatches = new Map();

        matches.forEach((match) => {

            if (!match || typeof match !== "object") {
                return;
            }

            const roundName = this.getRoundName(match);

            if (!groupedMatches.has(roundName)) {
                groupedMatches.set(roundName, []);
            }

            groupedMatches.get(roundName).push(match);
        });

        // ======================================
        // RENDER ROUND HEADERS AND MATCHES
        // ======================================

        groupedMatches.forEach((roundMatches, roundName) => {

            const roundHeader =
                document.createElement("div");

            roundHeader.className = "darts-round-header";
            roundHeader.textContent = roundName;

            matchContainer.appendChild(roundHeader);

            roundMatches.forEach((match) => {

                try {

                    matchContainer.appendChild(
                        this.createMatchRow(match)
                    );

                } catch (error) {

                    console.error(
                        "[MMM-Darts] Rendering error:",
                        error
                    );
                }
            });
        });

        wrapper.appendChild(matchContainer);

        return wrapper;
    }

});
