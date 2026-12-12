const axios = require("axios");

class DartsApi {

    async getTournamentFixtures(tournamentId) {

        const url =
            `https://tournaments.darts.web.gc.pdcservices.co.uk/v2/${tournamentId}`;

        const response = await axios.get(url);

        const tournament =
            response.data.data.attributes;

        const matches = [];

        tournament.stages.forEach(stage => {

            stage.fixtures.forEach(fixture => {

                matches.push({

                    fixtureId: fixture.fixtureID,

                    round: stage.stage.name,

                    status: fixture.status || "Unknown",

                    player1:
                        fixture.participant1?.fullName ||
                        fixture.participant1?.name ||
                        "TBD",

                    player2:
                        fixture.participant2?.fullName ||
                        fixture.participant2?.name ||
                        "TBD",

                    score1:
                        fixture.participant1Score ??
                        "-",

                    score2:
                        fixture.participant2Score ??
                        "-"
                });
            });
        });

        matches.sort((a, b) =>
            a.round.localeCompare(b.round)
        );

        return matches;
    }
}

module.exports = DartsApi;