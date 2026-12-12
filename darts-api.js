const axios = require("axios");

class DartsApi {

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

                // Only include today's matches
                if (fixture.startDate !== today) {
                    return;
                }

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
                        fixture.participant1Score ?? "-",

                    score2:
                        fixture.participant2Score ?? "-",

                    startDate: fixture.startDate,

                    startTime:
                        fixture.startTime || "00:00:00"
                });
            });
        });

        // Sort:
        // 1. Live matches first
        // 2. Then chronological order

        matches.sort((a, b) => {

            const liveA =
                a.status.toLowerCase().includes("live");

            const liveB =
                b.status.toLowerCase().includes("live");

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