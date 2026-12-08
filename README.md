---
license: cc-by-4.0
pretty_name: AI Tools and AI Graveyard Dataset (ToolDirectory.ai)
language:
  - en
tags:
  - ai-tools
  - ai-startups
  - software-catalog
  - acquisitions
  - shutdowns
size_categories:
  - 1K<n<10K
configs:
  - config_name: ai_tools
    data_files: data/ai-tools.csv
    default: true
  - config_name: ai_graveyard
    data_files: data/ai-graveyard.csv
---

# AI Tools and AI Graveyard Dataset

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.24883887.svg)](https://doi.org/10.5281/zenodo.24883887)

Two open tables from [ToolDirectory.ai](https://tooldirectory.ai), refreshed every week:

- **`ai-tools`**: the live catalogue of AI tools: name, website, a one-line description, pricing model, categories and the tool's Editor's Score (1 to 5) where it has one.
- **`ai-graveyard`**: AI tools that have shut down or been acquired, with the date, the cause, the acquirer and a short dated note on what happened. It is the data behind the [AI Graveyard](https://tooldirectory.ai/ai-graveyard).

Each file comes as CSV and JSON in [`data/`](data/).

## Current numbers

<!-- stats:start -->
As of 2026-12-08:

| Table | Rows |
| --- | --: |
| AI tools (`data/ai-tools.*`) | 2,577 |
| Tools with an Editor's Score | 1,789 |
| Graveyard entries (`data/ai-graveyard.*`) | 457 |
| Graveyard: shut down | 205 |
| Graveyard: acquired | 252 |

Pricing model across the catalogue: Paid 1,403, Freemium 836, Free Trial 203, Free 135.

Graveyard entries by year of shutdown or acquisition: 2026: 193, 2025: 148, 2024: 73, 2023: 26.
<!-- stats:end -->

## How the data is made

Listings are researched with AI tools and checked by ToolDirectory.ai editors against each vendor's own site. A tool enters the graveyard only when a shutdown or a closed acquisition is confirmed from the vendor, the acquirer or archived copies of the site. Announced deals that have not closed, and licence-and-hire deals where the company stays independent, are not counted as acquisitions. Each graveyard date is the shutdown day or the acquisition date.

The Editor's Score is ToolDirectory.ai's own rating from five sub-scores. How it works: [tooldirectory.ai/how-we-score](https://tooldirectory.ai/how-we-score).

These files are generated from the public feeds at [`/feed/catalog.json`](https://tooldirectory.ai/feed/catalog.json) and [`/feed/graveyard.json`](https://tooldirectory.ai/feed/graveyard.json) by [`scripts/build.mjs`](scripts/build.mjs), run weekly by a GitHub Action.

## Fields

### `ai-tools`

| Field          | Meaning                                     |
| -------------- | ------------------------------------------- |
| `name`         | Tool name                                   |
| `url`          | The tool's page on ToolDirectory.ai         |
| `visitURL`     | The vendor's website                        |
| `description`  | One-line description                        |
| `pricingModel` | Free, Freemium, Free Trial or Paid          |
| `editorScore`  | Editor's Score, 1 to 5; empty if not scored |
| `scoredAt`     | Date the score was set                      |
| `categories`   | Categories, separated by `; ` in the CSV    |
| `updatedAt`    | Last time the listing changed               |

### `ai-graveyard`

| Field              | Meaning                                                    |
| ------------------ | ---------------------------------------------------------- |
| `name`             | Tool name                                                  |
| `url`              | The tool's page on ToolDirectory.ai                        |
| `status`           | `shutdown` or `acquired`                                   |
| `cause`            | `shutdown`, `acquisition`, `domain-expired` or `abandoned` |
| `deceasedAt`       | Date of the shutdown or the acquisition (YYYY-MM-DD)       |
| `acquiredBy`       | Acquirer, if acquired                                      |
| `acquirerURL`      | Acquirer's website                                         |
| `lastKnownPricing` | Last known price, where recorded                           |
| `categories`       | Categories, separated by `; ` in the CSV                   |
| `note`             | What happened, with dates                                  |

## Licence and attribution

[CC BY 4.0](LICENSE). You may use, share and adapt the data, including commercially, if you credit the source with a link:

> Source: [ToolDirectory.ai](https://tooldirectory.ai)

For the graveyard, please link to [tooldirectory.ai/ai-graveyard](https://tooldirectory.ai/ai-graveyard).

## Cite this

> ToolDirectory.AI. _AI Tools and AI Graveyard Dataset_. Zenodo. https://doi.org/10.5281/zenodo.24883887. Data from https://tooldirectory.ai.

The DOI above always points to the latest archived version; each release also gets its own version DOI on Zenodo.

A [`CITATION.cff`](CITATION.cff) file is included, so GitHub shows a "Cite this repository" button.

## Corrections

Found a tool listed wrongly, or one that has shut down? Open an issue here, or use the contact form on [tooldirectory.ai](https://tooldirectory.ai). Corrections reach the files the following week.
