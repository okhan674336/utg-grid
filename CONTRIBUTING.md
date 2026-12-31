# Contributing to UTG Grid

Bug reports, ideas and code are welcome, from inspectors as well as developers. You don't need to write code to help: telling us how your scan sheets are laid out is just as useful.

## Report a problem or suggest an idea

Open an [issue](https://github.com/okhan674336/utg-grid/issues). For a bug, include the columns, rows, scan order and a few readings that show it.

**Never post real inspection data.** Use made-up readings, and leave out client, site and equipment names.

## Change the code

1. For anything bigger than a small fix, open or comment on an issue first, so that two people don't do the same work.
2. Fork the repository and create a branch.
3. Edit `index.html`. The whole app is in this one file, and there is nothing to install or build. Open it in a browser to try your change.
4. Add or update a test in `test.cjs`, then run the tests with Node 20 or newer:

   ```
   node --test test.cjs
   ```

5. Open a pull request that says what changed and how you checked it. Add a screenshot if the page looks different.

AI tools are fine to use. Say so in the pull request, and make sure that you understand and have tested the change yourself.

## What to keep

- **Works offline:** no network requests, server, tracking or outside libraries.
- **Never changes a reading:** the CSV keeps the digits exactly as typed, and a missing reading keeps its place in the grid.
- **Stops when unsure:** unclear input shows an error and blocks the export instead of guessing.
- **Doesn't judge results:** the app arranges readings. It doesn't decide whether equipment is acceptable or safe.
