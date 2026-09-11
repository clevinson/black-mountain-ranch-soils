# Black Mountain Ranch Soils

An interactive soil map of Black Mountain Ranch created for **SSC 205: Field Studies in California Soils** at UC Davis.

![Black Mountain Ranch soil map](docs/map-preview.png)

The map presents 13 finalized map units over satellite imagery. Each polygon carries its map-unit symbol, and the legend includes the unit name, slope range, composition, and assigned color. Users can select or hide units, focus the map on a unit, adjust polygon opacity, and download the completed map as GeoJSON or KMZ.

## Run locally

Requires Node.js 22 or newer.

```sh
npm install
npm run dev
```

Open <http://127.0.0.1:8765/>.

## Build and test

```sh
npm test
npm run typecheck
npm run build
npm run preview
```

The production build is written to `dist/`.

## Map data

The finalized downloads are committed in `public/data/`:

- `bmr-soils.geojson` — full-resolution GeoJSON
- `bmr-soils.kml` and `bmr-soils.kmz` — Google Earth exports
- `bmr-soils-display.geojson` — topology-preserving, one-meter-simplified geometry used by the browser

The display copy keeps the interface responsive without changing the full-resolution downloads.

The previous class map was retrieved from the [UC Davis Black Mountain Ranch soils site](https://soilmap4-1.lawr.ucdavis.edu/bmr-soils/), then revised using field observations and class mapping decisions.

## Technology

- React and TypeScript
- Vite
- MapLibre GL JS
- Tailwind CSS with Radix UI primitives
- Esri World Imagery

MapLibre uses a continuously animated WebGL camera for smooth pan and zoom. Satellite imagery and web fonts require an internet connection; the soil geometry and interface are served locally.
