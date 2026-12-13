const axios = require("axios");

class DartsApi {

    getPlayerName(player) {

        if (!player) {
            return "TBD";
        }

        return [
            player.firstName || "",
            player.lastName || ""
        ]
            .join(" ")
            .trim();
    }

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
                        this.getPlayerName(
                            fixture.participant1
                        ),

                    player2:
                        this.getPlayerName(
                            fixture.participant2
                        ),

                    score1:
                        fixture.participant1Score ?? "-",

                    score2:
                        fixture.participant2Score ?? "-"
                });
            });
        });

        return matches;
    }
}

module.exports = DartsApi;
