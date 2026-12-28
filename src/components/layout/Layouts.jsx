import { Suspense, useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate, useNavigationType, useSearchParams } from 'react-router-dom';
import heroUrl from '../../assets/auth-hero.webp';
import { homeFor, useAuth } from '../../context/AuthContext.jsx';
import { useCart } from '../../context/CartContext.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';
import CartDrawer from '../cart/CartDrawer.jsx';
import ErrorBoundary from '../ErrorBoundary.jsx';
import { Badge, Button, CountBadge, Drawer, Icon, PageLoader } from '../ui/index.js';
import AnnouncementBanner from './AnnouncementBanner.jsx';
import Logo from './Logo.jsx';
import NotificationBell from './NotificationBell.jsx';
import styles from './Shell.module.css';
import UserMenu from './UserMenu.jsx';

const SkipLink = () => (
  <a href="#main" className={styles.skip}>
    Skip to content
  </a>
);

const DEMO_ROLES = [
  { key: 'guest', label: 'Preview: Guest', email: null },
  { key: 'customer', label: 'Preview: Customer', email: 'customer@goodpanda.test', password: 'customer123' },
  { key: 'owner', label: 'Preview: Restaurant Owner', email: 'owner1@goodpanda.test', password: 'owner123' },
  { key: 'admin', label: 'Preview: Admin', email: 'admin@goodpanda.test', password: 'admin123' },
  { key: 'hub_operator', label: 'Preview: Hub Operator', email: 'hubop@goodpanda.test', password: 'hub123' },
];

function RoleSwitcher() {
  const { user, login, logout } = useAuth();
  const navigate = useNavigate();
  const current = user?.role || 'guest';

  const onChange = async (e) => {
    const next = e.target.value;
    const item = DEMO_ROLES.find((r) => r.key === next);
    if (!item) return;
    if (!item.email) {
      logout();
      navigate('/');
      return;
    }
    const loggedIn = await login({ email: item.email, password: item.password });
    navigate(homeFor(loggedIn));
  };

  return (
    <select aria-label="Switch preview role" className={styles.roleSwitch} value={current} onChange={onChange}>
      {DEMO_ROLES.map((r) => (
        <option key={r.key} value={r.key}>
          {r.label}
        </option>
      ))}
    </select>
  );
}

function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const isDark = theme === 'dark';
  return (
    <button
      type="button"
      className={styles.iconLink}
      onClick={toggle}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Light mode' : 'Dark mode'}
    >
      <Icon name={isDark ? 'sun' : 'moon'} size={20} />
    </button>
  );
}

function Content() {
  const { pathname } = useLocation();
  const navType = useNavigationType();
  // New pages start at the top; back/forward (POP) keeps the browser's restored position.
  useEffect(() => {
    if (navType !== 'POP') window.scrollTo(0, 0);
  }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps
  // A crash inside one page shows a message there; the header stays usable, and the
  // `key` clears the error as soon as the user moves to another page.
  return (
    <ErrorBoundary scope="page" key={pathname}>
      <Suspense fallback={<PageLoader />}>
        <Outlet />
      </Suspense>
    </ErrorBoundary>
  );
}

function SearchForm({ className }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const urlQ = pathname === '/' ? params.get('q') || '' : '';
  const [q, setQ] = useState(urlQ);
  useEffect(() => setQ(urlQ), [urlQ]);

  const submit = (e) => {
    e.preventDefault();
    const term = q.trim();
    navigate(term ? `/?q=${encodeURIComponent(term)}` : '/');
  };

  return (
    <form role="search" className={`${styles.search} ${className || ''}`} onSubmit={submit}>
      <span className={styles.searchIcon}>
        <Icon name="search" size={18} />
      </span>
      <input
        type="search"
        className={styles.searchInput}
        placeholder="Search restaurants or dishes"
        aria-label="Search restaurants or dishes"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
    </form>
  );
}

function CartButton() {
  const { count, drawerOpen, openCart } = useCart();
  return (
    <button
      type="button"
      className={styles.iconLink}
      onClick={openCart}
      aria-haspopup="dialog"
      aria-expanded={drawerOpen}
      aria-label={count ? `Cart, ${count} item${count === 1 ? '' : 's'}` : 'Cart, empty'}
    >
      <Icon name="cart" size={21} />
      <CountBadge count={count} tone="brand" className={styles.iconBadge} />
    </button>
  );
}

/** Publishes the sticky header's height as --header-offset so page-level sticky bars sit below it. */
function useHeaderOffset() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const root = document.documentElement;
    const ro = new ResizeObserver(() => root.style.setProperty('--header-offset', `${el.offsetHeight}px`));
    ro.observe(el);
    return () => {
      ro.disconnect();
      root.style.removeProperty('--header-offset');
    };
  }, []);
  return ref;
}

/** Guests and customers: airy Prostuti-style header with search, cart, theme toggle, bell and account. */
export function PublicLayout() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const headerRef = useHeaderOffset();
  const shopper = !user || user.role === 'customer';
  // Home has its own hero search; a second box in the header would be clutter.
  const showSearch = pathname !== '/';
  return (
    <div className={styles.publicShell}>
      <SkipLink />
      <header ref={headerRef} className={styles.header}>
        <div className={`${styles.container} ${styles.headerRow}`}>
          <Logo tagline="Fresh · Fast · Drone delivery" />
          {showSearch && <SearchForm className={styles.searchDesktop} />}
          <nav className={styles.navLinks} aria-label="Main">
            <NavLink to="/" end className={styles.navLink}>
              Restaurants
            </NavLink>
            {user?.role === 'customer' && (
              <NavLink to="/orders" className={styles.navLink}>
                My orders
              </NavLink>
            )}
            {shopper && (
              <NavLink to="/checkout" className={styles.navLink}>
                Checkout
              </NavLink>
            )}
          </nav>
          <div className={styles.actions}>
            <RoleSwitcher />
            <ThemeToggle />
            {shopper && <CartButton />}
            {user ? (
              <>
                <NotificationBell />
                <UserMenu />
              </>
            ) : (
              <>
                <Button variant="ghost" to="/login" className={styles.hideXs}>
                  Log in
                </Button>
                <Button variant="primary" to="/register">
                  Get started
                </Button>
              </>
            )}
          </div>
        </div>
        {showSearch && (
          <div className={`${styles.container} ${styles.searchMobile}`}>
            <SearchForm />
          </div>
        )}
      </header>
      <main id="main" tabIndex={-1} className={`${styles.container} ${styles.page}`}>
        <AnnouncementBanner />
        <Content />
      </main>
      <footer className={styles.footer}>
        <div className={`${styles.container} ${styles.footerGrid}`}>
          <div className={styles.footerBrand}>
            <Logo tagline="Drone food delivery" />
            <p className={styles.footerDesc}>
              Order fresh meals from trusted local kitchens, delivered by autonomous drone to your nearest pickup hub.
            </p>
          </div>
          <div className={styles.footerCol}>
            <h3>Explore</h3>
            <Link to="/">Browse restaurants</Link>
            <Link to="/checkout">Checkout</Link>
            {user?.role === 'customer' && <Link to="/orders">Track my orders</Link>}
          </div>
          <div className={styles.footerCol}>
            <h3>Partners</h3>
            <Link to="/register">Open a restaurant</Link>
            <Link to="/login">Partner sign in</Link>
          </div>
          <div className={styles.footerCol}>
            <h3>Delivery</h3>
            <span>Pay cash on hub collection</span>
            <span>Live drone telemetry</span>
            <span>Direct kitchen chat</span>
          </div>
        </div>
        <div className={`${styles.container} ${styles.footerRow}`}>
          <span>© {new Date().getFullYear()} GoodPanda. All rights reserved.</span>
          <span>Fresh food, flown to your nearest hub.</span>
        </div>
      </footer>
      {shopper && <CartDrawer />}
    </div>
  );
}

const NAV = {
  owner: {
    label: 'Restaurant workspace',
    badge: 'Owner',
    home: '/owner/orders',
    cta: { label: 'Manage menu', to: '/owner/menu', note: 'Keep dishes updated for faster drone dispatch.' },
    items: [
      ['/owner/orders', 'Orders', 'receipt'],
      ['/owner/menu', 'Menu', 'utensils'],
      ['/owner/insights', 'Insights', 'chart'],
      ['/owner/earnings', 'Earnings', 'cash'],
      ['/owner/reviews', 'Reviews', 'star'],
      ['/owner', 'My restaurant', 'store'],
    ],
  },
  admin: {
    label: 'Admin console',
    badge: 'Admin',
    home: '/admin',
    cta: { label: 'Verify pickup', to: '/admin/pickup', note: 'Validate customer pickup codes at hubs.' },
    items: [
      ['/admin', 'Dashboard', 'grid'],
      ['/admin/orders', 'Orders', 'receipt'],
      ['/admin/payouts', 'Payouts', 'cash'],
      ['/admin/campaigns', 'Campaigns', 'send'],
      ['/admin/coupons', 'Coupons', 'star'],
      ['/admin/disputes', 'Disputes', 'alertTriangle'],
      ['/admin/pickup', 'Pickup verify', 'checkCircle'],
      ['/admin/restaurants', 'Restaurants', 'store'],
      ['/admin/users', 'Users', 'users'],
      ['/admin/hub-staff', 'Hub operators', 'user'],
      ['/admin/hubs', 'Hubs', 'mapPin'],
      ['/admin/drones', 'Drones', 'drone'],
      ['/admin/audit', 'Audit log', 'history'],
      ['/admin/fleet-health', 'Fleet health', 'batteryCharging'],
      ['/admin/settings', 'Settings', 'settings'],
    ],
  },
  hub_operator: {
    label: 'Hub operations',
    badge: 'Hub operator',
    home: '/hub',
    cta: { label: 'Verify pickup', to: '/admin/pickup', note: 'Confirm incoming hub arrivals and handovers.' },
    items: [
      ['/hub', 'Hub queue', 'inbox'],
      ['/admin/pickup', 'Pickup verify', 'checkCircle'],
    ],
  },
};

function SideNav({ nav }) {
  return (
    <>
      <div className={styles.roleTag}>{nav.label}</div>
      <nav className={styles.sideNav} aria-label={nav.label}>
        {nav.items.map(([to, label, icon]) => (
          <NavLink key={to} to={to} end className={styles.sideLink}>
            <Icon name={icon} size={19} />
            {label}
          </NavLink>
        ))}
      </nav>
      {nav.cta && (
        <div className={styles.sidebarCard}>
          <div className={styles.sidebarCardTitle}>
            <Icon name="sparkles" size={16} />
            <span>Quick shortcut</span>
          </div>
          <p className={styles.sidebarCardNote}>{nav.cta.note}</p>
          <Button to={nav.cta.to} variant="primary" size="sm" block>
            {nav.cta.label}
          </Button>
        </div>
      )}
    </>
  );
}

/** Owners, admins, and hub operators: Prostuti-style sidebar on desktop, drawer on mobile. */
export function DashboardLayout() {
  const { user } = useAuth();
  const nav = NAV[user.role];
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => setMenuOpen(false), [pathname]);

  return (
    <div className={styles.dash}>
      <SkipLink />
      <aside className={styles.sidebar}>
        <div className={styles.sidebarHead}>
          <Logo to={nav.home} tagline={nav.badge} />
        </div>
        <div className={styles.sidebarBody}>
          <SideNav nav={nav} />
        </div>
      </aside>
      <div className={styles.dashMain}>
        <header className={styles.topbar}>
          <Button
            variant="ghost"
            icon="menu"
            iconOnly
            aria-label="Open menu"
            className={styles.menuBtn}
            onClick={() => setMenuOpen(true)}
          />
          <span className={styles.topbarLogo}>
            <Logo to={nav.home} />
          </span>
          <div className={styles.topbarBadge}>
            <Badge tone="brand" dot>
              {nav.label}
            </Badge>
          </div>
          <div className={styles.actions}>
            <RoleSwitcher />
            <ThemeToggle />
            <NotificationBell />
            <UserMenu />
          </div>
        </header>
        <main id="main" tabIndex={-1} className={styles.dashContent}>
          <AnnouncementBanner />
          <Content />
        </main>
      </div>
      <Drawer open={menuOpen} onClose={() => setMenuOpen(false)} title="GoodPanda">
        <SideNav nav={nav} />
      </Drawer>
    </div>
  );
}

/** Picks the shell for shared routes (profile, order page, 404…) by role. */
export function RoleLayout() {
  const { user, ready } = useAuth();
  if (!ready) return <PageLoader />;
  return user && NAV[user.role] ? <DashboardLayout /> : <PublicLayout />;
}

export function AuthLayout() {
  return (
    <div className={styles.auth}>
      <SkipLink />
      <div className={styles.authStory} aria-hidden="true">
        <div className={styles.authStoryTop}>
          <Logo tagline="Drone food delivery" />
        </div>
        <div className={styles.authArtWrap}>
          <div className={styles.authSpark}>
            <Icon name="sparkles" size={18} />
          </div>
          <div className={styles.authShowcase}>
            <img src={heroUrl} alt="" />
            <div className={styles.authShowcasePill}>
              <Icon name="drone" size={16} />
              <span>Live hub delivery</span>
            </div>
          </div>
        </div>
        <div className={styles.authStoryCopy}>
          <span className={styles.authEyebrow}>
            <span className={styles.eyebrowDot} />
            Fast, reliable drone hubs
          </span>
          <strong>Your favourite food, flown straight to a hub near you.</strong>
          <span>Order from local kitchens, follow every flight live, and pay cash when you collect.</span>
          <ul className={styles.authChecks}>
            <li>
              <Icon name="checkCircle" size={17} />
              Live kitchen & drone telemetry
            </li>
            <li>
              <Icon name="checkCircle" size={17} />
              Zero card needed — pay cash at pickup
            </li>
            <li>
              <Icon name="checkCircle" size={17} />
              Dedicated portals for customers, owners & admins
            </li>
          </ul>
        </div>
      </div>
      <div className={styles.authMain}>
        <div className={styles.authHeader}>
          <span className={styles.authMobileLogo}>
            <Logo />
          </span>
          <div className={styles.actions}>
            <ThemeToggle />
          </div>
        </div>
        <main id="main" tabIndex={-1} className={styles.authBody}>
          <div className={styles.authInner}>
            <Content />
          </div>
        </main>
      </div>
    </div>
  );
}
