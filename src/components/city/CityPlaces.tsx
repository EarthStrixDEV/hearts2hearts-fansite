import { Button } from "@/components/ui/Button";
import { HeartIcon } from "@/components/ui/HeartIcon";
import type { CitySpotView } from "@/lib/db/seed/city";
import css from "./CityFallback.module.css";

/**
 * Every place on the map as plain HTML: name, description and link. This is how keyboard and screen-reader visitors
 * reach everything the map shows, in 3D or 2D, and it works with no JavaScript.
 */
export function CityPlaces({ spots }: { spots: readonly CitySpotView[] }) {
  if (spots.length === 0) return null;
  return (
    <section className={css.places} aria-labelledby="city-places-heading">
      <div className={css.placesCol}>
        <div className={css.placesHead}>
          <span className="lbl" style={{ color: "var(--pink-700)" }}>Heart Town</span>
          <h2 id="city-places-heading" className={`disp ${css.placesTitle}`}>Places</h2>
          <p className={css.placesLede}>Every building on the map, as a list.</p>
        </div>
        <ul className={css.placesGrid}>
          {spots.map((spot) => (
            <li key={spot.id} className={css.place}>
              <h3 className={`disp ${css.placeName}`}>
                <span aria-hidden="true" className={css.placeDot} style={{ background: spot.dot }} />
                {spot.name}
              </h3>
              <p className={css.placeText}>{spot.description}</p>
              <Button href={spot.href} variant="secondary" className="mt-auto min-h-11 px-[18px] text-[15px]">
                <HeartIcon size={14} />
                <span>Go to page<span className="sr-only">: {spot.name}</span></span>
              </Button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
