# Dribbble Designers Scraper JSON schema explorer

Check a directory search before using the [Dribbble Designers Scraper on Apify](https://apify.com/benthepythondev/dribbble-designers-scraper). Edit the JSON to see how many rows the Actor could return. Explore 14 output fields and test how the Actor handles a designer who appears twice.

[Download the standalone explorer](https://github.com/benthepythondev00/playground-dribbble-designers-scraper/raw/refs/heads/main/index.html) and open the saved HTML file in a browser. No installation, account or API key is needed. The editor works offline and keeps the input on your device.

![Two directories with three slots each, five unique example designers and an estimate for six rows](explorer.png)

## Why can a limit of three produce five rows?

The limit applies to each URL. Move the slider to three. The first directory contributes A, B and C. The second contains B, E, C and F. The Actor skips B and C because it has already saved them. E and F bring the total to five. The letters represent fictional cards, not live results.

The Actor matches on designer ID and falls back to the profile URL when the ID is missing. A row’s `search_url` records the first directory that contributed it. You cannot infer all matching searches from that field.

## Check the live schema with Python

Save **input.json** and **check.py** from the explorer in one folder. Run `python3 check.py` there with Python 3.10 or later. The script makes one public GET request to Apify for the current build. It checks the input locally and stops if the build has changed. A successful response for the bundled example looks like this.

```json
{"schema": "apify", "maxRows": 6, "actorStarted": false}
```

With a copy of the full repository, use `python3 examples/check.py --offline` to check against the included [input schema](schema/input.json). Both checks use the same directory restrictions as the editor. Omit either property to use its default. An empty URL list would silently fall back to Berlin, so the checker rejects it. The published schema lacks a URL count limit, but the implementation reads only the first 20.

## What does a designer row contain?

Developers mapping exports can use the [field dictionary](schema/fields.json) to distinguish scalar values from lists of skills, shot links and preview images. The [dataset view](schema/dataset.json) displays only a subset. The dictionary reflects the parser and a successful build 1.0.1 dataset, with no designer records included. A location can be a rate label. Missing response times are null.

## What does it cost?

The explorer and schema check are free. The [Apify pricing page](https://apify.com/benthepythondev/dribbble-designers-scraper/pricing) lists separate charges for Actor runs. At the Free plan rates checked on 18 December 2026, six saved rows cost $0.018 plus $0.0002 for four start events at 4 GB. The estimate uses the selected plan and full row ceiling. It does not place a spending limit.

Dribbble’s [terms](https://dribbble.com/terms) restrict scraping. Obtain permission before collecting or reusing data. This independent example never contacts Dribbble or starts a run.

## Rebuild and test

From the repository root, run `python3 build.py`, `python3 -m unittest discover -s tests` and `node --test tests/request.test.cjs` with Node 18 or later. The code uses the MIT license. IBM Plex is bundled under the [SIL Open Font License](OFL.txt).
