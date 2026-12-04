# Game rules update

## Questions and teams

- The lobby offers 1 to 7 questions per team and 2 to 8 teams.
- Teams keep unique question assignments. If the active question bank cannot fill the requested team count and difficulty mix without reusing questions, the API rejects creation or joining with its existing stock error.
- Each team needs at least one active question assignment per configured round; bank stock is the effective limit.

## Incorrect placements

- Each incorrect card placement removes 2 seconds from the current game timer.
- The server records the penalty and returns the updated remaining time, so refreshes and other views stay in sync.
- The penalty resets when the next round starts. It applies to the currently answering player/team and does not alter the score formula.
