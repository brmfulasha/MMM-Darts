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

        const today =
            new Date().toISOString().split("T")[0];

        tournament.stages.forEach(stage => {

            stage.fixtures.forEach(fixture => {

                // Show today's matches only

                if (fixture.startDate !== today) {
                    return;
                }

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

                    country1:
                        fixture.participant1?.countryCode || "",

                    country2:
                        fixture.participant2?.countryCode || "",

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

        // LIVE matches first
        // Then sort by match time

        matches.sort((a, b) => {

            const liveStatuses = [
                "live",
                "in progress",
                "in-progress",
                "playing"
            ];

            const liveA =
                liveStatuses.some(status =>
                    String(a.status)
                        .toLowerCase()
                        .includes(status)
                );

            const liveB =
                liveStatuses.some(status =>
                    String(b.status)
                        .toLowerCase()
                        .includes(status)
                );

            if (liveA && !liveB) {
                return -1;
            }

            if (!liveA && liveB) {
                return 1;
            }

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