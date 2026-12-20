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
        this.error = null;

        this.sendSocketNotification("DARTS_CONFIG", this.config);

        const interval = Math.max(10000, Number(this.config.updateInterval) || 60000);
        this.refreshTimer = setInterval(() => {
            this.sendSocketNotification("DARTS_REFRESH");
        }, interval);
    },

    getStyles() {
        return ["darts.css"];
    },

    formatLocalTime(startDate, startTime) {
        if (!startDate || !startTime) return "";
        const time = String(startTime);
        const date = new Date(`${startDate}T${time}${/Z$|[+-]\d{2}:?\d{2}$/.test(time) ? "" : "Z"}`);
        return Number.isNaN(date.getTime())
            ? ""
            : date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    },

    socketNotificationReceived(notification, payload) {
        if (notification === "DARTS_DATA") {
            this.matches = Array.isArray(payload) ? payload : [];
            this.error = Array.isArray(payload) ? null : "Invalid tournament data received";
            this.loaded = true;
            this.updateDom(500);
        } else if (notification === "DARTS_ERROR") {
            this.error = String(payload || "Unknown API error");
            this.loaded = true;
            this.updateDom(500);
        }
    },

    getPlayerName(player) {
        if (player == null || player === "") return "TBD";
        if (typeof player === "string") return player;
        if (typeof player === "object") {
            return player.name || player.fullName || player.playerName ||
                [player.firstName, player.lastName].filter(Boolean).join(" ") || "TBD";
        }
        return String(player);
    },

    getMatchStatus(match) {
        const status = match.status ?? match.matchStatus ?? match.state ?? "";
        return typeof status === "object" && status !== null
            ? String(status.name || "")
            : String(status);
    },

    getRoundName(match) {
        const round = match.round ?? match.roundName ?? "Other Matches";
        if (typeof round === "object" && round !== null) {
            return String(round.name || round.roundName || "Other Matches");
        }
        return String(round || "Other Matches");
    },

    createMatchRow(match) {
        const row = document.createElement("div");
        row.className = "darts-match";

        const players = [
            {
                name: this.getPlayerName(match.player1 ?? match.homePlayer ?? match.playerOne ?? match.home),
                score: match.score1 ?? match.homeScore ?? match.player1Score ?? match.homeSets ?? ""
            },
            {
                name: this.getPlayerName(match.player2 ?? match.awayPlayer ?? match.playerTwo ?? match.away),
                score: match.score2 ?? match.awayScore ?? match.player2Score ?? match.awaySets ?? ""
            }
        ];

        players.forEach((player) => {
            const playerRow = document.createElement("div");
            playerRow.className = "darts-player";

            const name = document.createElement("span");
            name.className = "darts-player-name";
            name.textContent = player.name;

            const score = document.createElement("span");
            score.className = "darts-score";
            score.textContent = String(player.score);

            playerRow.appendChild(name);
            playerRow.appendChild(score);
            row.appendChild(playerRow);
        });

        // Show time and status only; dates are intentionally omitted.
        const time = this.formatLocalTime(match.startDate ?? match.date, match.startTime ?? match.time);
        const status = this.getMatchStatus(match);
        const details = [time, status].filter(Boolean);
        if (details.length) {
            const footer = document.createElement("div");
            footer.className = "darts-match-footer";
            footer.textContent = details.join(" | ");
            row.appendChild(footer);
        }
        return row;
    },

    getDom() {
        const wrapper = document.createElement("div");
        wrapper.className = "MMM-Darts";

        const header = document.createElement("div");
        header.className = "darts-header";
        header.textContent = this.config.header;
        wrapper.appendChild(header);

        if (!this.loaded) {
            const loading = document.createElement("div");
            loading.className = "darts-loading dimmed";
            loading.textContent = "Loading darts fixtures...";
            wrapper.appendChild(loading);
            return wrapper;
        }

        if (this.error) {
            const errorMessage = document.createElement("div");
            errorMessage.className = "darts-error";
            errorMessage.textContent = `Darts API: ${this.error}`;
            wrapper.appendChild(errorMessage);
        }

        const maxMatches = Math.max(0, Math.floor(Number(this.config.maxMatches) || 10));
        const matches = (Array.isArray(this.matches) ? this.matches : [])
            .filter((match) => match && typeof match === "object")
            .slice(0, maxMatches);

        if (!matches.length) {
            const empty = document.createElement("div");
            empty.className = "darts-empty dimmed";
            empty.textContent = this.error ? "Unable to load fixtures" : "No matches currently available";
            wrapper.appendChild(empty);
            return wrapper;
        }

        const container = document.createElement("div");
        container.className = "darts-matches";
        const grouped = new Map();
        matches.forEach((match) => {
            const round = this.getRoundName(match);
            if (!grouped.has(round)) grouped.set(round, []);
            grouped.get(round).push(match);
        });

        grouped.forEach((roundMatches, roundName) => {
            const roundHeader = document.createElement("div");
            roundHeader.className = "darts-round-header";
            roundHeader.textContent = roundName;
            container.appendChild(roundHeader);
            roundMatches.forEach((match) => {
                try {
                    container.appendChild(this.createMatchRow(match));
                } catch (error) {
                    console.error("[MMM-Darts] Match rendering error:", error, match);
                }
            });
        });

        wrapper.appendChild(container);
        return wrapper;
    }
});
