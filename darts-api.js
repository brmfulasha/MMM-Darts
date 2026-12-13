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

                    fixtureId:
                        fixture.fixtureID,

                    round:
                        stage.stage.name,

                    status:
                        fixture.status || "Unknown",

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
                        fixture.participant2Score ?? "-",

                    startDate:
                        fixture.startDate,

                    startTime:
                        fixture.startTime || "00:00:00"
                });
            });
        });

        // Sort by date/time
        matches.sort((a, b) => {

            const dateA =
                new Date(
                    `${a.startDate}T${a.startTime}`
                );

            const dateB =
                new Date(
                    `${b.startDate}T${b.startTime}`
                );

            return dateA - dateB;
        });

        return matches;
    }
}

module.exports = DartsApi;
