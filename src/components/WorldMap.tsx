import { useState, memo } from "react";
import {
  ComposableMap,
  Geographies,
  Geography,
  Marker,
  ZoomableGroup,
} from "react-simple-maps";

const geoUrl = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

/**
 * Every country visited, by region: the one list both the map and the region columns in Credentials read, so the
 * two can't drift. `id` is the ISO 3166-1 numeric code the world-atlas file uses. Countries too small for the
 * 110m atlas (Singapore is not in it) carry `dot`, a [lon, lat] where the map draws a marker instead.
 */
type Country = { name: string; id: string; dot?: [number, number] };
export const regions: { name: string; description: string; countries: Country[] }[] = [
  {
    name: "Europe",
    description: "Deep understanding of European business culture and digital marketing landscapes",
    countries: [
      { name: "Latvia", id: "428" },
      { name: "Lithuania", id: "440" },
      { name: "Estonia", id: "233" },
      { name: "Poland", id: "616" },
      { name: "Finland", id: "246" },
      { name: "Sweden", id: "752" },
      { name: "Norway", id: "578" },
      { name: "Croatia", id: "191" },
      { name: "Romania", id: "642" },
      { name: "Italy", id: "380" },
      { name: "Germany", id: "276" },
      { name: "Denmark", id: "208" },
      { name: "Spain", id: "724" },
      { name: "Portugal", id: "620" },
      { name: "France", id: "250" },
      { name: "Austria", id: "040" },
      { name: "Czechia", id: "203" },
      { name: "Slovakia", id: "703" },
      { name: "Hungary", id: "348" },
      { name: "Greece", id: "300" },
      { name: "Turkey", id: "792" },
      { name: "Georgia", id: "268" },
      { name: "United Kingdom", id: "826" },
      { name: "Switzerland", id: "756" },
    ],
  },
  {
    name: "Asia",
    description: "Experience with emerging markets and diverse consumer behaviors",
    countries: [
      { name: "Thailand", id: "764" },
      { name: "Malaysia", id: "458" },
      { name: "Indonesia", id: "360" },
      { name: "Singapore", id: "702", dot: [103.82, 1.35] },
      { name: "Vietnam", id: "704" },
      { name: "Japan", id: "392" },
      { name: "Sri Lanka", id: "144" },
    ],
  },
  {
    name: "Middle East",
    description: "Cross-cultural marketing experience in complex markets",
    countries: [
      { name: "Jordan", id: "400" },
      { name: "Israel", id: "376" },
    ],
  },
  {
    name: "Africa",
    description: "Implemented fin-tech and digital marketing solutions in developing economies",
    countries: [
      { name: "Zambia", id: "894" },
      { name: "Botswana", id: "072" },
      { name: "Egypt", id: "818" },
    ],
  },
  {
    name: "Americas",
    description: "Experience across diverse American markets from North to South",
    countries: [
      { name: "United States", id: "840" },
      { name: "Colombia", id: "170" },
      { name: "Mexico", id: "484" },
    ],
  },
];

const visited = new Map(regions.flatMap((r) => r.countries).map((c) => [c.id, c]));
export const countryCount = visited.size;
/* Europe, Asia (the Middle East included), Africa, North America (US, Mexico), South America (Colombia). */
export const continentCount = 5;

const WorldMap = () => {
  const [hoveredCountry, setHoveredCountry] = useState<string | null>(null);
  const [tooltipContent, setTooltipContent] = useState("");

  return (
    <div className="relative w-full">
      <div className="w-full rounded-lg overflow-hidden">
        <ComposableMap
          projection="geoMercator"
          projectionConfig={{
            scale: 120,
            center: [0, 30],
          }}
          style={{ width: "100%", height: "auto" }}
        >
          <ZoomableGroup zoom={1} minZoom={1} maxZoom={1}>
            <Geographies geography={geoUrl}>
              {({ geographies }) =>
                geographies.map((geo) => {
                  const countryId = geo.id;
                  const isVisited = visited.has(countryId);
                  const isHovered = hoveredCountry === countryId;

                  return (
                    <Geography
                      key={geo.rsmKey}
                      geography={geo}
                      onMouseEnter={() => {
                        if (isVisited) {
                          setHoveredCountry(countryId);
                          setTooltipContent(visited.get(countryId)?.name || geo.properties.name);
                        }
                      }}
                      onMouseLeave={() => {
                        setHoveredCountry(null);
                        setTooltipContent("");
                      }}
                      style={{
                        default: {
                          fill: isVisited 
                            ? "#ffffff"
                            : "#2a2a36",
                          stroke: "#0c0c12",
                          strokeWidth: isVisited ? 0.8 : 0.3,
                          outline: "none",
                        },
                        hover: {
                          fill: isVisited 
                            ? "#22d3ee"
                            : "#2a2a36",
                          stroke: "#0c0c12",
                          strokeWidth: isVisited ? 1.2 : 0.3,
                          outline: "none",
                          cursor: isVisited ? "pointer" : "default",
                        },
                        pressed: {
                          fill: isVisited 
                            ? "#22d3ee"
                            : "#2a2a36",
                          outline: "none",
                        },
                      }}
                    />
                  );
                })
              }
            </Geographies>
            {[...visited.values()].filter((c) => c.dot).map((c) => (
              <Marker
                key={c.id}
                coordinates={c.dot!}
                onMouseEnter={() => setTooltipContent(c.name)}
                onMouseLeave={() => setTooltipContent("")}
              >
                <circle r={2.6} fill="#ffffff" stroke="#0c0c12" strokeWidth={0.6} />
              </Marker>
            ))}
          </ZoomableGroup>
        </ComposableMap>
      </div>

      {/* Tooltip */}
      {tooltipContent && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 px-4 py-2 bg-card border border-border rounded-lg shadow-sm z-10">
          <span className="text-sm font-semibold text-white">
            {tooltipContent}
          </span>
        </div>
      )}

      {/* Legend */}
      <div className="flex justify-center gap-8 mt-6">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-white rounded-sm" />
          <span className="text-sm text-muted-foreground">Visited</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-brand-edge rounded-sm" />
          <span className="text-sm text-muted-foreground">Not yet</span>
        </div>
      </div>
    </div>
  );
};

export default memo(WorldMap);
