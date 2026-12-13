const axios = require("axios");

class DartsApi {

    getPlayerName(player) {

        if (!player) {
            return "TBD";
        }

        return [
            player.firstName || "",
            player.lastName || ""
        ].join(" ").trim();
    }

    async getTournamentFixtures(tournamentId) {

        const url =
            `https://tournaments.darts.web.gc.pdcservices.co.uk/v2/${tournamentId}`;

        const response = await axios.get(url);

        const tournament =
            response.data.data.attributes;

        const matches = [];

        // Find the most recent fixture date in the tournament
        const allDates = [];

        tournament.stages.forEach(stage => {

            stage.fixtures.forEach(fixture => {

                if (fixture.startDate) {
                    allDates.push(fixture.startDate);
                }

            });
        });

        const latestDate =
            allDates.sort().pop();

        console.log(
            "[MMM-Darts] Using fixture date:",
            latestDate
        );

        tournament.stages.forEach(stage => {

            stage.fixtures.forEach(fixture => {

                // Only show fixtures from latest date
