Module.register("MMM-Darts", {

    defaults: {
        tournamentId: "10873",
        updateInterval: 6 * 60000,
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
            60000,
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

        const date = String(startDate).trim();
        const time = String(startTime).trim();

        const hasTimezone =
            /Z$|[+-]\d{2}:?\d{2}$/.test(time);

        const dateTime = new Date(
            `${date}T${time}${hasTimezone ? "" : "Z"}`
        );

        if (Number.isNaN(dateTime.getTime())) {
            return "";
        }

        return dateTime.toLocaleTimeString([], {
            hour: "numeric",
            minute: "2-digit"
        });
    },

    // ==========================================
    // RECEIVE SOCKET DATA
    // ==========================================

    socketNotificationReceived(notification, payload) {

        if (notification === "DARTS_DATA") {

            console.log(
                "[MMM-Darts] Received matches:",
                payload
            );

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

            console.error(
                "[MMM-Darts] API error:",
                payload
            );

            this.error = String(
                payload || "Unknown API error"
            );

            this.loaded = true;
            this.updateDom(500);
        }
    },

    // ==========================================
    // GET PLAYER NAME
    // ==========================================

    getPlayerName(player) {

        if (!player) {
            return "TBD";
        }

        if (typeof player === "string") {
            return player.trim() || "TBD";
        }

        if (typeof player === "object") {

            const fullName = [
                player.firstName,
                player.lastName
            ]
                .filter(Boolean)
                .join(" ")
                .trim();

            return (
                fullName ||
                player.fullName ||
                player.name ||
                player.playerName ||
                "TBD"
            );
        }

        return String(player);
    },

    // ==========================================
    // GET PLAYER COUNTRY CODE
    // ==========================================

    getPlayerCountryCode(country) {

        if (!country) {
            return "";
        }

        let value = country;

        if (typeof country === "object") {

            value =
                country.countryCode ??
                country.country_code ??
                country.nationalityCode ??
                country.iso2 ??
                country.iso3 ??
                country.code ??
                country.name ??
                country.country ??
                country.nationality ??
                "";
        }

        if (!value) {
            return "";
        }

        const code = String(value)
            .trim()
            .toLowerCase();

        const countries = {

            // UK Nations

            england: "gb-eng",
            english: "gb-eng",
            eng: "gb-eng",
            "gb-eng": "gb-eng",

            scotland: "gb-sct",
            scottish: "gb-sct",
            sco: "gb-sct",
            sct: "gb-sct",
            "gb-sct": "gb-sct",

            wales: "gb-wls",
            welsh: "gb-wls",
            wal: "gb-wls",
            wls: "gb-wls",
            "gb-wls": "gb-wls",

            "northern ireland": "gb-nir",
            "northern irish": "gb-nir",
            nir: "gb-nir",
            "gb-nir": "gb-nir",

            // United Kingdom

            "united kingdom": "gb",
            "great britain": "gb",
            british: "gb",
            uk: "gb",
            gbr: "gb",
            gb: "gb",

            // Ireland

            ireland: "ie",
            irish: "ie",
            irl: "ie",

            // Netherlands

            netherlands: "nl",
            dutch: "nl",
            ned: "nl",
            nld: "nl",

            // Germany

            germany: "de",
            german: "de",
            ger: "de",
            deu: "de",

            // Belgium

            belgium: "be",
            belgian: "be",
            bel: "be",

            // Australia

            australia: "au",
            australian: "au",
            aus: "au",

            // Austria

            austria: "at",
            austrian: "at",
            aut: "at",

            // Poland

            poland: "pl",
            polish: "pl",
            pol: "pl",

            // United States

            usa: "us",
            "united states": "us",
            american: "us",

            // Canada

            canada: "ca",
            canadian: "ca",
            can: "ca",

            // New Zealand

            "new zealand": "nz",
            nzl: "nz",

            // Sweden

            sweden: "se",
            swe: "se",

            // Denmark

            denmark: "dk",
            den: "dk",
            dnk: "dk",

            // Norway

            norway: "no",
            nor: "no",

            // Finland

            finland: "fi",
            fin: "fi",

            // France

            france: "fr",
            fra: "fr",

            // Spain

            spain: "es",
            esp: "es",

            // Italy

            italy: "it",
            ita: "it",

            // Czech Republic

            czechia: "cz",
            "czech republic": "cz",
            cze: "cz",

            // Hungary

            hungary: "hu",
            hun: "hu",

            // Croatia

            croatia: "hr",
            cro: "hr",
            hrv: "hr",

            // South Africa

            "south africa": "za",
            rsa: "za",
            zaf: "za",

            // Japan

            japan: "jp",
            jpn: "jp",

            // Philippines

            philippines: "ph",
            phi: "ph",
            phl: "ph"
        };

        const normalized = countries[code] || code;

        const valid =
            /^[a-z]{2}$/.test(normalized) ||
            /^gb-(eng|sct|wls|nir)$/.test(normalized);

        if (!valid) {

            console.warn(
                "[MMM-Darts] Unknown country:",
                country
            );

            return "";
        }

        return normalized;
    },

    // ==========================================
    // CREATE COUNTRY FLAG
    // ==========================================

    createPlayerFlag(country) {

        const countryCode =
            this.getPlayerCountryCode(country);

        if (!countryCode) {
            return null;
        }

        const flag = document.createElement("img");

        flag.className = "darts-player-flag";

        flag.src =
            `https://flagcdn.io/${countryCode}.svg`;

        flag.alt = `${countryCode} flag`;

        flag.width = 17;
        flag.height = 13;

        flag.loading = "eager";

        flag.onerror = function() {

            console.warn(
                "[MMM-Darts] Flag failed:",
                this.src
            );

            this.style.display = "none";
        };

        return flag;
    },

    // ==========================================
    // GET MATCH STATUS
    // ==========================================

    getMatchStatus(match) {

        const status =
            match.status ??
            match.matchStatus ??
            match.state ??
            "";

        if (status && typeof status === "object") {

            return String(
                status.name ||
                status.status ||
                status.value ||
                ""
            );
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
            "result",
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

        if (
            score1 === "" ||
            score2 === "" ||
            score1 === "-" ||
            score2 === "-" ||
            score1 == null ||
            score2 == null
        ) {
            return 0;
        }

        const s1 = Number(score1);
        const s2 = Number(score2);

        if (
            !Number.isFinite(s1) ||
            !Number.isFinite(s2)
        ) {
            return 0;
        }

        if (s1 > s2) return 1;
        if (s2 > s1) return 2;

        return 0;
    },

    // ==========================================
    // CREATE PLAYER ROW WITH FLAG
    // ==========================================

    createPlayerRow(name, score, result, country) {

        const row = document.createElement("div");

        row.className = "darts-player";

        if (result === "winner") {
            row.classList.add("winner");
        }

        if (result === "loser") {
            row.classList.add("loser");
        }

        const playerInfo =
            document.createElement("div");

        playerInfo.className = "darts-player-info";

        // Country Flag

        const flag = this.createPlayerFlag(country);

        if (flag) {
            playerInfo.appendChild(flag);
        }

        // Player Name

        const playerName =
            document.createElement("span");

        playerName.className = "darts-player-name";
        playerName.textContent = name;

        playerInfo.appendChild(playerName);

        // Player Score

        const playerScore =
            document.createElement("span");

        playerScore.className = "darts-score";

        playerScore.textContent =
            String(score ?? "");

        row.appendChild(playerInfo);
        row.appendChild(playerScore);

        return row;
    },

    // ==========================================
    // CREATE MATCH ROW
    // ==========================================

    createMatchRow(match) {

        const row = document.createElement("div");

        row.className = "darts-match";

        // Player Objects

        const playerObject1 =
            match.player1 ??
            match.homePlayer ??
            match.playerOne ??
            match.home;

        const playerObject2 =
            match.player2 ??
            match.awayPlayer ??
            match.playerTwo ??
            match.away;

        // Player Names

        const player1 =
            this.getPlayerName(playerObject1);

        const player2 =
            this.getPlayerName(playerObject2);

        // Player Countries

        const country1 =
            match.player1CountryCode ||
            match.country1 ||
            match.homeCountryCode ||
            (
                playerObject1 &&
                typeof playerObject1 === "object"
                    ? (
                        playerObject1.countryCode ||
                        playerObject1.country ||
                        playerObject1.nationality ||
                        ""
                    )
                    : ""
            );

        const country2 =
            match.player2CountryCode ||
            match.country2 ||
            match.awayCountryCode ||
            (
                playerObject2 &&
                typeof playerObject2 === "object"
                    ? (
                        playerObject2.countryCode ||
                        playerObject2.country ||
                        playerObject2.nationality ||
                        ""
                    )
                    : ""
            );

        console.log(
            "[MMM-Darts] Player countries:",
            {
                player1,
                country1,
                player2,
                country2
            }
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

        } else if (winner === 2) {

            result1 = "loser";
            result2 = "winner";
        }

        // Player 1

        row.appendChild(
            this.createPlayerRow(
                player1,
                score1,
                result1,
                country1
            )
        );

        // Player 2

        row.appendChild(
            this.createPlayerRow(
                player2,
                score2,
                result2,
                country2
            )
        );

        // Match Time and Status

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

        // Match Container

        const matchContainer =
            document.createElement("div");

        matchContainer.className = "darts-matches";

        const configuredMax =
            Number(this.config.maxMatches);

        const maxMatches =
            Number.isFinite(configuredMax)
                ? Math.max(0, Math.floor(configuredMax))
                : 10;

        const matches =
            this.matches.slice(0, maxMatches);

        // Group Matches By Round

        const groupedMatches = new Map();

        matches.forEach((match) => {

            if (
                !match ||
                typeof match !== "object"
            ) {
                return;
            }

            const roundName =
                this.getRoundName(match);

            if (!groupedMatches.has(roundName)) {

                groupedMatches.set(
                    roundName,
                    []
                );
            }

            groupedMatches
                .get(roundName)
                .push(match);
        });

        // Render Round Headers and Matches

        groupedMatches.forEach(
            (roundMatches, roundName) => {

                const roundHeader =
                    document.createElement("div");

                roundHeader.className =
                    "darts-round-header";

                roundHeader.textContent =
                    roundName;

                matchContainer.appendChild(
                    roundHeader
                );

                roundMatches.forEach((match) => {

                    try {

                        const matchRow =
                            this.createMatchRow(match);

                        matchContainer.appendChild(
                            matchRow
                        );

                    } catch (error) {

                        console.error(
                            "[MMM-Darts] Rendering error:",
                            error,
                            match
                        );
                    }
                });
            }
        );

        wrapper.appendChild(matchContainer);

        return wrapper;
    }
});
