import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { assetUrl } from '../../api/http.js';
import { restaurantApi } from '../../api/index.js';
import FavoriteButton from '../../components/restaurant/FavoriteButton.jsx';
import {
  Avatar,
  Badge,
  Button,
  Card,
  Chip,
  EmptyState,
  ErrorState,
  Icon,
  InfoTooltip,
  Media,
  RatingSummary,
  Skeleton,
} from '../../components/ui/index.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import styles from './RestaurantList.module.css';

const HOW_IT_WORKS =
  'Order from a local restaurant, choose a drone hub near you, and we fly your food there. Show your pickup code and pay cash when you collect.';

const BENEFITS = [
  { icon: 'store', label: 'Trusted local kitchens' },
  { icon: 'drone', label: 'Fast hub drone flights' },
  { icon: 'cash', label: 'Cash on hub collection' },
  { icon: 'message', label: 'Live tracking & kitchen chat' },
];

function HeroSearch({ value, onSearch }) {
  const [term, setTerm] = useState(value);
  useEffect(() => setTerm(value), [value]);
  return (
    <form
      role="search"
      className={styles.search}
      onSubmit={(e) => {
        e.preventDefault();
        onSearch(term.trim());
      }}
    >
      <label htmlFor="hero-search" className="visually-hidden">
        Search restaurants or dishes
      </label>
      <Icon name="search" size={20} className={styles.searchIcon} />
      <input
        id="hero-search"
        type="search"
        className={styles.searchInput}
        placeholder="Biryani, salads, cafés…"
        value={term}
        onChange={(e) => setTerm(e.target.value)}
      />
      <Button type="submit" variant="primary" className={styles.searchBtn}>
        Search
      </Button>
    </form>
  );
}

/** Prostuti-inspired tilted phone preview & floating status cards over a soft sky orb. */
function HeroShowcase() {
  return (
    <div className={styles.heroVisual} aria-hidden="true">
      <div className={styles.visualOrb} />
      <div className={styles.phoneFrame}>
        <div className={styles.phoneNotch} />
        <div className={styles.phoneTop}>
          <span className={styles.phoneBrand}>
            <span className={styles.phoneBrandDot} />
            GoodPanda
          </span>
          <span className={styles.phoneAvatar}>GP</span>
        </div>
        <div className={styles.phoneMission}>
          <span className={styles.phoneMissionTag}>Live flight</span>
          <strong>Drone GP-04 en route</strong>
          <p>Kitchen to Campus North Hub</p>
          <div className={styles.phoneProgressTrack}>
            <span className={styles.phoneProgressFill} />
          </div>
          <div className={styles.phoneMissionFoot}>
            <span>72% flown</span>
            <span className={styles.phoneMiniPill}>ETA 4 min</span>
          </div>
        </div>
        <div className={styles.phoneListTitle}>Order updates</div>
        <div className={styles.phoneItem}>
          <span className={`${styles.phoneTile} ${styles.tileSky}`}>
            <Icon name="utensils" size={14} />
          </span>
          <div className={styles.phoneItemText}>
            <strong>Kitchen packed</strong>
            <span>Sealed &amp; loaded</span>
          </div>
          <span className={styles.phoneCheck}>
            <Icon name="check" size={12} strokeWidth={3} />
          </span>
        </div>
        <div className={styles.phoneItem}>
          <span className={`${styles.phoneTile} ${styles.tileTeal}`}>
            <Icon name="drone" size={14} />
          </span>
          <div className={styles.phoneItemText}>
            <strong>In flight to hub</strong>
            <span>Battery 88% · Clear sky</span>
          </div>
          <span className={styles.phoneLiveDot} />
        </div>
        <div className={styles.phoneItem}>
          <span className={`${styles.phoneTile} ${styles.tileAmber}`}>
            <Icon name="mapPin" size={14} />
          </span>
          <div className={styles.phoneItemText}>
            <strong>Ready for pickup</strong>
            <span>Show code &amp; pay cash</span>
          </div>
        </div>
      </div>

      <div className={`${styles.floatCard} ${styles.floatTop}`}>
        <span className={styles.floatCheck}>
          <Icon name="check" size={14} strokeWidth={3} />
        </span>
        <div>
          <strong>Hot food, zero traffic</strong>
          <span>Direct aerial route to your hub</span>
        </div>
      </div>

      <div className={`${styles.floatCard} ${styles.floatBottom}`}>
        <span className={styles.floatSpark}>
          <Icon name="sparkles" size={16} />
        </span>
        <div>
          <strong>Live order support</strong>
          <span>Instant chat with the kitchen</span>
        </div>
      </div>
    </div>
  );
}

const SORTS = [
  { value: 'recommended', label: 'Recommended' },
  { value: 'rating', label: 'Top rated' },
  { value: 'name', label: 'Name (A–Z)' },
];

function RestaurantCard({ restaurant: r }) {
  return (
    <div className={styles.cardWrap}>
      <Card to={`/restaurants/${r._id}`} padding="none" className={styles.card}>
        <div className={styles.coverWrap}>
          <Media
            src={assetUrl(r.coverUrl)}
            ratio="16 / 9"
            icon="store"
            iconSize={40}
            className={r.isOpen ? undefined : styles.closedCover}
          />
          <Badge tone={r.isOpen ? 'success' : 'neutral'} dot className={styles.status}>
            {r.isOpen ? 'Open' : 'Closed'}
          </Badge>
        </div>
        <div className={styles.cardBody}>
          <Avatar name={r.name} src={assetUrl(r.logoUrl)} size={44} square className={styles.logo} />
          <div className={styles.cardText}>
            <div className={styles.nameRow}>
              <h3 className={styles.name}>{r.name}</h3>
              <RatingSummary avg={r.ratingAvg} count={r.ratingCount} compact />
            </div>
            {r.categories.length > 0 && (
              <ul className={styles.tags} aria-label="Categories">
                {r.categories.map((c) => (
                  <li key={c} className={styles.tag}>
                    {c}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </Card>
      <FavoriteButton restaurant={r} size="sm" className={styles.fav} />
    </div>
  );
}

function CardSkeleton() {
  return (
    <div className={styles.skeletonCard} aria-hidden="true">
      <Skeleton className={styles.skeletonCover} />
      <div className={styles.cardBody}>
        <Skeleton width={44} height={44} />
        <div className={styles.cardText}>
          <Skeleton variant="text" width="70%" />
          <Skeleton variant="text" width="45%" />
        </div>
      </div>
    </div>
  );
}

export default function RestaurantList() {
  const [params, setParams] = useSearchParams();
  const q = (params.get('q') || '').trim();
  const category = params.get('category') || '';
  const sort = SORTS.some((o) => o.value === params.get('sort')) ? params.get('sort') : 'recommended';
  const openNow = params.get('open') === '1';
  const savedOnly = params.get('saved') === '1';
  const queried = Boolean(q || category || openNow || sort !== 'recommended');
  const filtered = queried || savedOnly;
  const { user, isFavorite } = useAuth();
  const canSave = user?.role === 'customer';

  const all = useAsync(() => restaurantApi.list(), []);
  // Personalised rail: saved + previously ordered first, top-rated filler for guests.
  const picks = useAsync(() => restaurantApi.recommended({ limit: 5 }), [user?._id]);
  const results = useAsync(
    () =>
      queried
        ? restaurantApi.list({ ...(q && { q }), ...(category && { category }), ...(openNow && { openNow: 'true' }), sort })
        : Promise.resolve(null),
    [q, category, openNow, sort],
  );
  const { data: raw, error, ...source } = queried ? results : all;
  const data = raw && savedOnly ? raw.filter((r) => isFavorite(r._id)) : raw;
  // Filter changes render once before the new request starts, while `data` is still null.
  const loading = source.loading || (!data && !error);

  const categories = useMemo(
    () => [...new Set((all.data || []).flatMap((r) => r.categories))].sort((a, b) => a.localeCompare(b)),
    [all.data],
  );

  const update = (next) => {
    const merged = {
      q,
      category,
      sort: sort === 'recommended' ? '' : sort,
      open: openNow ? '1' : '',
      saved: savedOnly ? '1' : '',
      ...next,
    };
    setParams(Object.fromEntries(Object.entries(merged).filter(([, v]) => v)));
  };
  const retry = () => (queried ? results.reload() : all.reload());

  let heading = 'All restaurants';
  if (q) heading = `Results for “${q}”`;
  else if (category) heading = category;
  else if (savedOnly) heading = 'Saved restaurants';
  else if (openNow) heading = 'Open now';

  return (
    <div className={styles.page}>
      <section className={styles.hero} aria-labelledby="home-title">
        <div className={styles.heroGrid}>
          <div className={styles.heroCopy}>
            <span className={styles.eyebrow}>
              <span className={styles.eyebrowDot} aria-hidden="true" />
              Autonomous hub drone delivery
            </span>
            <h1 id="home-title" className={styles.heroTitle}>
              Good food, flown to a{' '}
              <span className={styles.heroHighlight}>
                hub near you.
                <svg className={styles.heroUnderline} viewBox="0 0 220 14" fill="none" aria-hidden="true">
                  <path d="M4 10C66 3 152 2 216 9" stroke="#7dd3fc" strokeWidth="6" strokeLinecap="round" />
                </svg>
              </span>
              <InfoTooltip content={HOW_IT_WORKS} label="How GoodPanda works" size={18} />
            </h1>
            <p className={styles.heroSub}>
              Browse trusted local kitchens, track every flight in real time, and pick up your order with cash at the nearest drone hub.
            </p>
            <HeroSearch value={q} onSearch={(term) => update({ q: term })} />
            <div className={styles.assurances}>
              <span>
                <Icon name="checkCircle" size={16} />
                No card required
              </span>
              <span>
                <Icon name="checkCircle" size={16} />
                Live drone tracking
              </span>
            </div>
          </div>
          <HeroShowcase />
        </div>
      </section>

      <div className={styles.benefitStrip} aria-label="Platform highlights">
        {BENEFITS.map((b) => (
          <div key={b.label} className={styles.benefitItem}>
            <Icon name={b.icon} size={20} />
            <span>{b.label}</span>
          </div>
        ))}
      </div>

      <div className={styles.toolbar}>
        <div className={styles.quickFilters} role="group" aria-label="Quick filters">
          <Chip selected={openNow} icon="clock" onClick={() => update({ open: openNow ? '' : '1' })}>
            Open now
          </Chip>
          {canSave && (
            <Chip selected={savedOnly} icon="heart" onClick={() => update({ saved: savedOnly ? '' : '1' })}>
              Saved
            </Chip>
          )}
        </div>
        <label className={styles.sort}>
          <span>Sort by</span>
          <select value={sort} onChange={(e) => update({ sort: e.target.value === 'recommended' ? '' : e.target.value })}>
            {SORTS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {categories.length > 0 && (
        <div className={styles.chips} role="group" aria-label="Filter by category">
          <Chip selected={!category} onClick={() => update({ category: '' })}>
            All
          </Chip>
          {categories.map((c) => (
            <Chip key={c} selected={category === c} onClick={() => update({ category: category === c ? '' : c })}>
              {c}
            </Chip>
          ))}
        </div>
      )}

      {!queried && !savedOnly && picks.data?.length > 0 && (
        <section className={styles.band} aria-labelledby="picks-title">
          <div className={styles.resultsHead}>
            <div>
              <span className={styles.sectionEyebrow}>Curated</span>
              <h2 id="picks-title" className={styles.resultsTitle}>
                Picked for you
              </h2>
            </div>
            <span className={styles.count}>{canSave ? 'From your saved and past orders' : 'Top rated and open now'}</span>
          </div>
          <ul className={styles.picks}>
            {picks.data.map((r) => (
              <li key={r._id}>
                <Card to={`/restaurants/${r._id}`} padding="none" className={styles.pick}>
                  <Media src={assetUrl(r.coverUrl)} ratio="4 / 3" icon="store" iconSize={28} />
                  <div className={styles.pickBody}>
                    <strong className={styles.pickName}>{r.name}</strong>
                    <span className={styles.pickReason}>
                      {r.reason === 'saved' ? 'Saved' : r.reason === 'ordered' ? 'Ordered before' : 'Top rated'}
                      {r.ratingCount > 0 && ` · ★ ${Number(r.ratingAvg).toFixed(1)}`}
                    </span>
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="results-title" aria-busy={loading}>
        <div className={styles.resultsHead}>
          <div>
            {!filtered && <span className={styles.sectionEyebrow}>Explore kitchens</span>}
            <h2 id="results-title" className={styles.resultsTitle}>
              {heading}
            </h2>
          </div>
          <span className={styles.count} aria-live="polite">
            {!loading && !error && data ? `${data.length} ${data.length === 1 ? 'restaurant' : 'restaurants'}` : ''}
          </span>
          {filtered && (
            <Button variant="ghost" size="sm" icon="x" onClick={() => setParams({})} className={styles.clear}>
              Clear filters
            </Button>
          )}
        </div>

        {loading ? (
          <div className={styles.grid}>
            <span className="visually-hidden" role="status">
              Loading restaurants
            </span>
            {Array.from({ length: 6 }, (_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        ) : error ? (
          <Card>
            <ErrorState title="We couldn’t load restaurants" error={error} onRetry={retry} />
          </Card>
        ) : data.length === 0 ? (
          <Card>
            {savedOnly && !q && !category && !openNow ? (
              <EmptyState
                icon="heart"
                title="No saved restaurants yet"
                action={
                  <Button variant="primary" onClick={() => setParams({})}>
                    Browse restaurants
                  </Button>
                }
              >
                Tap the heart on a restaurant to keep it here.
              </EmptyState>
            ) : filtered ? (
              <EmptyState
                icon="search"
                title="No matches"
                action={
                  <Button variant="primary" onClick={() => setParams({})}>
                    Show all restaurants
                  </Button>
                }
              >
                Try another dish, category or filter.
              </EmptyState>
            ) : (
              <EmptyState icon="store" title="No restaurants yet">
                New kitchens are joining soon.
              </EmptyState>
            )}
          </Card>
        ) : (
          <div className={styles.grid}>
            {data.map((r) => (
              <RestaurantCard key={r._id} restaurant={r} />
            ))}
          </div>
        )}
      </section>

      {!user && !filtered && (
        <section className={styles.ctaBanner} aria-label="Partner with GoodPanda">
          <div className={styles.ctaCopy}>
            <h2>Ready to fly your orders faster?</h2>
            <p>Sign up as a customer to save favourites and track flights, or open your restaurant kitchen on GoodPanda.</p>
          </div>
          <div className={styles.ctaActions}>
            <Button to="/register" variant="secondary" size="lg" className={styles.ctaWhiteBtn}>
              Get started free
            </Button>
          </div>
        </section>
      )}
    </div>
  );
}
