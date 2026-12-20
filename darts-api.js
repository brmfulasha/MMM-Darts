const axios = require("axios");

class DartsApi {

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

        if (typeof player !== "object") {
            return "TBD";
        }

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

    // ==========================================
    // GET PLAYER COUNTRY
    // ==========================================

    getPlayerCountry(player) {

        if (!player || typeof player !== "object") {
            return "";
        }

        const country =
            player.countryCode ??
            player.country_code ??
            player.nationalityCode ??
            player.country ??
            player.nationality ??
            "";

        if (typeof country === "object" && country) {

            return (
                country.code ||
                country.iso2 ||
                country.countryCode ||
                country.name ||
                ""
            );
        }

        return String(country);
    }

    // ==========================================
    // GET PLAYER RANKING
    // ==========================================

    getPlayerRanking(player) {

        if (!player || typeof player !== "object") {
            return "";
        }

        return player.ranking ?? "";
    }

    // ==========================================
    // PARSE FIXTURE DATE / TIME
    // ==========================================

    getFixtureDate(fixture) {

        if (!fixture.startDate || !fixture.startTime) {
            return null;
        }

        const date = String(fixture.startDate);
        const time = String(fixture.startTime);

        // Avoid appending Z twice when a
        // timezone is already provided.

        const hasTimezone =
            /Z$|[+-]\d{2}:\d{2}$/.test(time);

        const dateTime = new Date(
            `${date}T${time}${hasTimezone ? "" : "Z"}`
        );

        if (Number.isNaN(dateTime.getTime())) {
            return null;
        }

        return dateTime;
    }

    // ==========================================
    // GET LOCAL CALENDAR DATE
    // ==========================================

    getLocalDate(date) {

        if (!(date instanceof Date) ||
            Number.isNaN(date.getTime())) {
            return "";
        }

        // Use local calendar components rather
        // than relying on locale-specific strings.

        const year = date.getFullYear();

        const month = String(
            date.getMonth() + 1
        ).padStart(2, "0");

        const day = String(
            date.getDate()
        ).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    // ==========================================
    // GET TOURNAMENT FIXTURES
    // ==========================================

    async getTournamentFixtures(tournamentId) {

        if (!tournamentId) {
            throw new Error(
                "Tournament ID is required"
            );
        }

        const url =
            `https://tournaments.darts.web.gc.pdcservices.co.uk/v2/${encodeURIComponent(tournamentId)}`;

        console.log(
            "[MMM-Darts] Fetching tournament:",
            tournamentId
        );

        // ======================================
        // REQUEST TOURNAMENT DATA
        // ======================================

        const response = await axios.get(url, {
            timeout: 15000,
            headers: {
                Accept: "application/json"
            }
        });

        // ======================================
        // VALIDATE RESPONSE
        // ======================================

        const tournament =
            response.data?.data?.attributes;

        if (!tournament) {

            throw new Error(
                "Invalid tournament response"
            );
        }

        if (!Array.isArray(tournament.stages)) {

            throw new Error(
                "Tournament stages not found"
            );
        }

        const matches = [];

        // ======================================
        // GET TODAY'S LOCAL DATE
        // ======================================

        const localToday = this.getLocalDate(
            new Date()
        );

        console.log(
            "[MMM-Darts] Local date:",
            localToday
        );

        // ======================================
        // PROCESS TOURNAMENT STAGES
        // ======================================

        tournament.stages.forEach(stage => {

            if (!Array.isArray(stage.fixtures)) {
                return;
            }

            const roundName =
                stage.stage?.name ||
                stage.name ||
                "Other Matches";

            // ==================================
            // PROCESS FIXTURES
            // ==================================

            stage.fixtures.forEach(fixture => {

                if (!fixture) {
                    return;
                }

                const fixtureDateTime =
                    this.getFixtureDate(fixture);

                if (!fixtureDateTime) {
                    return;
                }

                // ==================================
                // FILTER TODAY'S LOCAL FIXTURES
                // ==================================

                const fixtureLocalDate =
                    this.getLocalDate(
                        fixtureDateTime
                    );

                if (fixtureLocalDate !== localToday) {
                    return;
                }

                // ==================================
                // PARTICIPANTS
                // ==================================

                const player1 =
                    fixture.participant1;

                const player2 =
                    fixture.participant2;

                // ==================================
                // PLAYER COUNTRIES
                // ==================================

                const country1 =
                    this.getPlayerCountry(player1);

                const country2 =
                    this.getPlayerCountry(player2);

                // ==================================
                // CREATE MATCH OBJECT
                // ==================================

                matches.push({

                    fixtureId:
                        fixture.fixtureID,

                    round:
                        roundName,

                    status:
                        fixture.status || "Unknown",

                    // Player names

                    player1:
                        this.getPlayerName(player1),

                    player2:
                        this.getPlayerName(player2),

                    // Rankings

                    ranking1:
                        this.getPlayerRanking(player1),

                    ranking2:
                        this.getPlayerRanking(player2),

                    // Country fields compatible
                    // with updated MMM-Darts.js

                    player1CountryCode:
                        country1,

                    player2CountryCode:
                        country2,

                    // Preserve original fields

                    country1:
                        country1,

                    country2:
                        country2,

                    // Match scores

                    score1:
                        fixture.participant1Score ?? "-",

                    score2:
                        fixture.participant2Score ?? "-",

                    // Match date and time

                    startDate:
                        fixture.startDate,

                    startTime:
                        fixture.startTime

                });
            });
        });

        // ======================================
        // SORT MATCHES BY START TIME
        // ======================================

        matches.sort((a, b) => {

            const dateA = this.getFixtureDate(a);
            const dateB = this.getFixtureDate(b);

            return dateA.getTime() -
                   dateB.getTime();
        });

        // ======================================
        // DEBUG INFORMATION
        // ======================================

        console.log(
            `[MMM-Darts] Found ${matches.length} fixtures for today`
        );

        if (matches.length > 0) {

            console.log(
                "[MMM-Darts] First match:",
                JSON.stringify(matches[0], null, 2)
            );
        }

        return matches;
    }
}

module.exports = DartsApi;
