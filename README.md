# MMM-Darts

MagicMirror module showing PDC tournament fixtures and live scores.

## Installation

```bash
cd ~/MagicMirror/modules
git clone https://github.com/brmfulasha/MMM-Darts.git
cd MMM-Darts
npm install
```

## Configuration

```javascript
{
    module: "MMM-Darts",
    position: "top_left",
    config: {
        tournamentId: "10873",
        updateInterval: 60000,
        maxMatches: 10
    }
}
```