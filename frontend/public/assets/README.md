# Application assets

The application works without character portraits or optional logos. Missing files are represented by labeled placeholders in the interface; no image needs to be downloaded for the app to build or run.

## Included original artwork

- `logos/aegis-wordmark.svg` — original project wordmark used by the boot sequence.
- `logos/response-network-emblem.svg` — original generic response-network emblem used by the network module. It is not an Avengers insignia.
- `latveria-recon.jpg` — included generated reconnaissance-style illustration, referenced by the asset registry.

The application also draws its reactor/core illustration, threat crest, marker symbols, and operator sprite with inline SVG/React components under `src/components/`. These are not separate image files.

## Optional image slots

The following paths are registered in `src/data/assets.ts`, but the corresponding assets are currently unavailable and disabled. If you add an image, provide an original work, a properly licensed asset, or material you are otherwise authorized to redistribute. Do not copy movie stills, comic panels, character portraits, or official logos into this repository without permission.

| Filename | Intended slot |
| --- | --- |
| `characters/doctor-doom.jpg` | DOOM dossier and simulation header |
| `characters/iron-man.jpg` | Stark dossier and roster |
| `characters/captain-america.jpg` | Roster and map sightings |
| `characters/thor.jpg` | Roster and map sightings |
| `characters/hulk.jpg` | Roster and map sightings |
| `characters/black-widow.jpg` | Roster and map sightings |
| `characters/spider-man.jpg` | Roster and map sightings |
| `characters/doctor-strange.jpg` | Roster and dossiers |
| `stark-industries-logo.png` | Optional command-header brand asset |
| `avengers-logo.png` | Optional alliance brand asset |
| `arc-reactor.jpg` | Optional technology reference image |

The character paths are registered but unavailable and disabled. Dossiers show a labeled portrait-unavailable state; the paths are not requested by the browser while disabled. Roster and map views currently remain text/marker based until authorized character images are provided. Do not enable an unavailable path. For any future addition, use an original work, a properly licensed asset, or material you are otherwise authorized to redistribute. Do not copy movie stills, comic panels, character portraits, or official logos into this repository without permission. Keep required attribution and license information with any added asset.
