# Velliquot

Velliquot is a local unit converter. Type one quantity, such as `5 ft 11 in`, and every unit in that category updates. There are no from/to dropdowns.

The page is plain HTML, CSS, and JavaScript modules. It does not call the network. Pins, favorites, history, precision, custom units, and currency rates stay in `localStorage`. If the browser blocks storage, the session keeps working in memory and the page says so.

## Open locally

```bash
cd ~/Documents/Projects/Velliquot && python3 -m http.server 8777
```

Then open [http://127.0.0.1:8777/](http://127.0.0.1:8777/).

## Features

- Fifteen categories: Length, Mass, Temperature, Area, Volume, Cooking, Speed, Time, Pressure, Energy, Power, Data, Angle, Fuel economy, and Currency.
- Data lists SI units (powers of 1000) and IEC units (powers of 1024) in separate groups.
- The pinned sheet on the right keeps several results visible while you type the next quantity.
- Precision: Auto (up to 10 significant figures), fixed decimal places, or significant figures.
- History keeps the last 50 distinct entries. Favorites star units you use often. Custom units are defined against a built-in unit.
- Currency uses rates you type in. The table is labeled "Manual rates, not live" and no rates are fetched.

## Background


## Input

The quantity line accepts:

- `5 ft 11 in`
- `3 1/2 cups` (cups default to US cups)
- `72 F`
- `2.5e3 m`
- `12*3.5 cm`
- `(2+3)*4 km`
- `1.5 km + 300 m`
- `5 hours 30 minutes`
- `5 ft 11 in to cm` (`in` and `as` also mark a target)
- `km m` (shows `1 km = 1000 m`)

Adjacent compatible units are summed. Arithmetic uses `+`, `-`, `*`, `/`, parentheses, fractions, mixed numbers, scientific notation, and thousands separators. Parsing does not use `eval`.

Categories: Length, Mass, Temperature, Area, Volume, Cooking, Speed, Time, Pressure, Energy, Power, Data, Angle, Fuel economy, Currency.

Cooking converts volume to volume. Grams depend on the ingredient, so weight is not converted there. Mach is 340.29 m/s at sea level.

Custom units need a name, symbol, category, and a positive factor against a built-in linear unit. Temperature, fuel economy, and currency cannot take custom units.

## Currency

Rates are manual. The table stores units per 1 USD, or per whatever base you set. Conversion is `amount / source rate * target rate`. The page labels the table “Manual rates, not live”. Default numbers are an example table, not quotes.

## Keyboard

| Key | Action |
|---|---|
| ⌘K | Focus and select Quantity |
| ↑ / ↓ | Move the selected result |
| Enter | Copy the selected result |
| ⌘Enter | Pin the selected result |
| Escape | Close a menu or drawer, then clear search or Quantity |
| Tab / Shift+Tab | Move through controls |
| ← / → | Move from the selected row to its actions |

On launch, Quantity is focused.

## Tests

```bash
node --test
```

## License

MIT. See [LICENSE](LICENSE).

Part of my [portfolio](https://github.com/bbdll/portfolio).
