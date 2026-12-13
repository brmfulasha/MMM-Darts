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

// Sort live matches first, then by start time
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
