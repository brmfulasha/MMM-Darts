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

        const localToday =
            new Date().toLocaleDateString("en-CA");

        tournament.stages.forEach(stage => {

            stage.fixtures.forEach(fixture => {

                if (!fixture.startDate || !fixture.startTime) {
                    return;
                }

                // Convert GMT fixture time to local time
                const fixtureDateTime = new Date(
                    `${fixture.startDate}T${fixture.startTime}Z`
                );

                const fixtureLocalDate =
                    fixtureDateTime.toLocaleDateString(
                        "en-CA"
                    );

                // Only show fixtures occurring today locally
  
