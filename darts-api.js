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
                    fixtureDateTime.toLocaleDateString("en-CA");

                // Only show today's local fixtures
                if (fixtureLocalDate !== localToday) {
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

                    score1:
                        fixture.participant1Score ?? "-",

                    score2:
                        fixture.participant2Score ?? "-",

                    ranking1:
                        fixture.participant1?.ranking || "",

                    ranking2:
                        fixture.participant2?.ranking || "",

                    country1:
                        fixture.participant1?.countryCode || "",

                    country2:
                        fixture.participant2?.countryCode || "",

                    startDate:
                        fixture.startDate,

                    startTime:
                        fixture.startTime
                });
            });
        });

        // Sort by actual match time only

        matches.sort((a, b) => {

            const dateA = new Date(
                `${a.startDate}T${a.startTime}Z`
            );

            const dateB = new Date(
                `${b.startDate}T${b.startTime}Z`
            );

            return dateA - dateB;
        });

        console.log(
            `[MMM-Darts] Found ${matches.length} fixtures for today`
        );

        return matches;
    }
}

module.exports = DartsApi;
