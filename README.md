# UTG Grid

Turn a sequence of ultrasonic thickness readings in millimetres into a row-labelled CSV. The app is a single page with no signup, and it doesn't store or send your readings.

**[Open UTG Grid in your browser](https://okhan674336.github.io/utg-grid/)**

![Example grid with 11 of 12 readings, the lowest one in amber](docs/screenshot.png)

## Start

Open the link above. To work without a connection, use **Code → Download ZIP**, extract it and open **index.html** in your browser. Readings stay in your browser either way. Choose **Try example** for a fictional 4 × 3 set. The preview highlights every occurrence of the minimum value in amber.

1. Set the intended number of columns and rows.
2. Select the scan order and paste readings. Line breaks continue the same sequence.
3. Compare the positions and the recorded count with the source. Download the CSV before closing or reloading.

## Scan order

Start at the top left (R1/C1). Use the same order as the original scan. For example, six readings `1 2 3 4 5 6` in a three-column grid give these layouts.

| Order | First row | Second row |
| --- | --- | --- |
| Across each row (default) | 1 2 3 | 4 5 6 |
| Down each column | 1 3 5 | 2 4 6 |
| Rows, alternating direction | 1 2 3 | 6 5 4 |
| Columns, alternating direction | 1 4 5 | 2 3 6 |

Changing the order remaps the preview and CSV without editing the original sequence. Missing readings occupy a position even on a return pass. If the spreadsheet is already arranged as the desired grid, use the default and set the column count to its width.

## Input rules

Use a decimal point and up to six digits on either side of it. Commas and tabs separate successive entries. Two whole numbers joined by one comma, such as `5,2`, could be a decimal or two readings, so the app shows an error and asks for `5.2` or `5 2`. Empty comma or tab fields and standalone dashes reserve a position. Repeated spaces count as a single separator. Use a dash to represent each missing reading. Use plain numeric cells without headings or units.

For example, with three columns, entering `5.00, ,4.9` followed by `5.1 5.2 5.0` produces:

| Row | C1 | C2 | C3 |
| --- | --- | --- | --- |
| R1 | 5.00 | | 4.9 |
| R2 | 5.1 | 5.2 | 5.0 |

Unfilled trailing cells stay blank. Invalid entries and overflow block export. The CSV preserves typed precision. Spreadsheet software may change how numbers are displayed. Reloading discards all inputs.

This tool only arranges readings. It does not determine acceptance, compliance or fitness for service.

## Printing

Use your browser's Print command to print the full preview without the input panel or buttons. The lowest readings are underlined even when background colours are off. For more than eight columns, readings and column labels turn sideways to keep long numbers together. Check the first and last row and column in print preview, especially on smaller paper.

## Development

The application is self-contained. Run `node --test test.cjs` with Node 20+ for parsing, grid, validation and CSV regression checks. The tests use a small simulated document. For a browser check, load the example, verify 11 of 12 readings and confirm that R2/C3 is blank in the downloaded CSV.

## Contributing

Inspectors and developers are both welcome. See [CONTRIBUTING.md](CONTRIBUTING.md) for how to report a problem or change the code. Use fictional readings in issues and tests.

## License

[MIT](LICENSE)
