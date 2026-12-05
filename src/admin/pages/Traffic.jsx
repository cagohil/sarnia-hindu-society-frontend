import { useMemo, useState } from "react";
import { useFetch } from "../../lib/useFetch";
import { EmptyState, ErrorNote, Loading, PageHeader } from "../components/ui";

const RANGES = [
  { value: 7, label: "7 days" },
  { value: 30, label: "30 days" },
  { value: 90, label: "90 days" },
  { value: 365, label: "12 months" },
];

const regionNames = typeof Intl.DisplayNames === "function" ? new Intl.DisplayNames(["en"], { type: "region" }) : null;
const countryName = (code) => {
  if (!code || code === "ZZ") return "Unknown";
  try {
    return regionNames?.of(code) ?? code;
  } catch {
    return code;
  }
};

const PAGE_NAMES = {
  "/": "Home",
  "/gallery": "Photo Gallery",
  "/events": "Upcoming Events",
  "/contact": "Contact",
  "/donation": "Donation",
  "/membership": "Membership",
  "/resources": "Resource Links",
  "/schedule": "Monthly Mandir Schedule",
  "/board-of-directors-and-other-function": "Board of Directors",
  "/mandir-rentals": "Mandir Rentals",
  "/sanatan-kids": "Sanatan Kids",
  "/what-we-do": "What We Do",
  "/about-city-of-sarnia": "About City of Sarnia",
  "/education": "Education",
  "/aarti-audios": "Aarti Audios",
  "/shs-bhajan-book": "SHS Bhajan Book",
};
const pageName = (path) => PAGE_NAMES[path] ?? (path.startsWith("/gallery/") ? `Album: ${path.slice(9)}` : path);

const num = new Intl.NumberFormat("en-CA");
const shortDate = (iso, withYear) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-CA", { month: "short", day: "numeric", ...(withYear && { year: "numeric" }), timeZone: "UTC" });

function Change({ now, before }) {
  if (!before) return <span className="trf-change">No data for the previous period</span>;
  const pct = Math.round(((now - before) / before) * 100);
  const up = pct >= 0;
  return (
    <span className={`trf-change ${up ? "is-up" : "is-down"}`}>
      <i className={`fa-solid ${up ? "fa-arrow-trend-up" : "fa-arrow-trend-down"} me-1`} aria-hidden="true"></i>
      {up ? "+" : ""}
      {pct}% vs previous {""}
      period
    </span>
  );
}

/* ---------- Daily bar chart (single series, hover tooltip) ---------- */
function DailyChart({ data }) {
  const [hover, setHover] = useState(null);
  const W = 760;
  const H = 220;
  const pad = { top: 12, right: 8, bottom: 26, left: 40 };
  const innerW = W - pad.left - pad.right;
  const innerH = H - pad.top - pad.bottom;

  // Round the top of the scale up to a "nice" even number so the gridlines read cleanly.
  const max = Math.max(2, ...data.map((d) => d.views));
  const magnitude = Math.pow(10, Math.floor(Math.log10(max)));
  const top = [1, 2, 4, 6, 8, 10].map((m) => m * magnitude).find((v) => v >= max && v % 2 === 0) ?? 10 * magnitude;
  const gridValues = [0, top / 2, top];

  const slot = innerW / data.length;
  const gap = data.length > 120 ? 1 : 2;
  const barW = Math.max(1, slot - gap);
  const y = (v) => pad.top + innerH - (v / top) * innerH;
  const labelEvery = Math.ceil(data.length / 6);
  const multiYear = data.length > 60;

  const barPath = (x, v) => {
    const h = Math.max(0, (v / top) * innerH);
    if (h === 0) return "";
    const r = Math.min(4, barW / 2, h);
    const yTop = pad.top + innerH - h;
    const base = pad.top + innerH;
    return `M${x},${base} V${yTop + r} Q${x},${yTop} ${x + r},${yTop} H${x + barW - r} Q${x + barW},${yTop} ${x + barW},${yTop + r} V${base} Z`;
  };

  const hovered = hover !== null ? data[hover] : null;

  return (
    <div className="trf-chart" onMouseLeave={() => setHover(null)}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Page views per day">
        {gridValues.map((v) => (
          <g key={v}>
            <line x1={pad.left} x2={W - pad.right} y1={y(v)} y2={y(v)} className="trf-grid" />
            <text x={pad.left - 8} y={y(v)} className="trf-axis" textAnchor="end" dominantBaseline="middle">
              {num.format(v)}
            </text>
          </g>
        ))}
        {data.map((d, i) => {
          const x = pad.left + i * slot + gap / 2;
          return (
            <g key={d.date}>
              <path d={barPath(x, d.views)} className={`trf-bar${hover === i ? " is-hover" : ""}`} />
              {/* Wide invisible hit area so thin bars are easy to hover. */}
              <rect
                x={pad.left + i * slot}
                y={pad.top}
                width={slot}
                height={innerH}
                fill="transparent"
                onMouseEnter={() => setHover(i)}
                onFocus={() => setHover(i)}
                tabIndex={-1}
              />
              {i % labelEvery === 0 && (
                <text x={x + barW / 2} y={H - 8} className="trf-axis" textAnchor="middle">
                  {shortDate(d.date, multiYear && i === 0)}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      {hovered && (
        <div
          className="trf-tooltip"
          style={{ left: `${((pad.left + hover * slot + slot / 2) / W) * 100}%` }}
          role="status"
        >
          <strong>{shortDate(hovered.date, true)}</strong>
          <div>
            <span className="trf-swatch" aria-hidden="true"></span>
            {num.format(hovered.views)} page views
          </div>
          <div className="text-muted">{num.format(hovered.visitors)} visitors</div>
        </div>
      )}
    </div>
  );
}

/* ---------- Ranked list with bars (countries, pages, sources) ---------- */
function RankedList({ rows, total, label, empty = "No data yet" }) {
  if (!rows.length) return <div className="adm-empty py-4">{empty}</div>;
  const max = Math.max(...rows.map((r) => r.views));
  return (
    <ol className="trf-rank">
      {rows.map((r) => (
        <li key={r.key} title={`${label(r)}: ${num.format(r.views)} page views, ${num.format(r.visitors)} visitors`}>
          <div className="trf-rank__row">
            <span className="trf-rank__label">{label(r)}</span>
            <span className="trf-rank__value">
              {num.format(r.views)}
              {total > 0 && <small> · {Math.round((r.views / total) * 100)}%</small>}
            </span>
          </div>
          <div className="trf-rank__track">
            <div className="trf-rank__bar" style={{ width: `${(r.views / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ol>
  );
}

export default function Traffic() {
  const [days, setDays] = useState(30);
  const [showAllCountries, setShowAllCountries] = useState(false);
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const { data, loading, error, reload } = useFetch(`/traffic?days=${days}&tz=${encodeURIComponent(tz)}`, { auth: true });

  const countries = useMemo(() => data?.countries ?? [], [data]);
  const visibleCountries = showAllCountries ? countries : countries.slice(0, 10);
  const total = data?.totals.views ?? 0;
  const topCountry = countries.find((c) => c.key !== "ZZ");
  const deviceTotal = (data?.devices ?? []).reduce((a, d) => a + d.views, 0);

  return (
    <>
      <PageHeader
        title="Website Traffic"
        subtitle="Visits to the public website. No personal data is stored; a visitor counts once per day."
        actions={
          <div className="adm-tabs mb-0" role="tablist" aria-label="Time range">
            {RANGES.map((r) => (
              <button key={r.value} type="button" role="tab" aria-selected={days === r.value} className={days === r.value ? "is-active" : ""} onClick={() => setDays(r.value)}>
                {r.label}
              </button>
            ))}
          </div>
        }
      />
      <ErrorNote error={error} onRetry={reload} />

      {loading && !data ? (
        <Loading />
      ) : (
        data && (
          <>
            <div className="adm-stats">
              <div className="adm-card adm-stat">
                <span className="adm-stat__icon"><i className="fa-solid fa-eye"></i></span>
                <span>
                  <span className="adm-stat__value d-block">{num.format(data.totals.views)}</span>
                  <span className="adm-stat__label d-block">Page views</span>
                  <Change now={data.totals.views} before={data.previous.views} />
                </span>
              </div>
              <div className="adm-card adm-stat">
                <span className="adm-stat__icon"><i className="fa-solid fa-user-group"></i></span>
                <span>
                  <span className="adm-stat__value d-block">{num.format(data.totals.visitors)}</span>
                  <span className="adm-stat__label d-block">Visitors</span>
                  <Change now={data.totals.visitors} before={data.previous.visitors} />
                </span>
              </div>
              <div className="adm-card adm-stat">
                <span className="adm-stat__icon"><i className="fa-solid fa-earth-americas"></i></span>
                <span>
                  <span className="adm-stat__value d-block">{countries.filter((c) => c.key !== "ZZ").length}</span>
                  <span className="adm-stat__label d-block">Countries</span>
                  <span className="trf-change">{topCountry ? `Most from ${countryName(topCountry.key)}` : "—"}</span>
                </span>
              </div>
              <div className="adm-card adm-stat">
                <span className="adm-stat__icon"><i className="fa-solid fa-file-lines"></i></span>
                <span>
                  <span className="adm-stat__value d-block">{data.totals.visitors ? (data.totals.views / data.totals.visitors).toFixed(1) : "0"}</span>
                  <span className="adm-stat__label d-block">Pages per visitor</span>
                </span>
              </div>
            </div>

            {total === 0 ? (
              <div className="adm-card">
                <EmptyState
                  icon="fa-solid fa-chart-column"
                  title="No visits recorded yet"
                  text="Visits are counted from the moment this version of the website is live. Check back after a day or two."
                />
              </div>
            ) : (
              <div className="row g-4">
                <div className="col-12">
                  <div className="adm-card">
                    <div className="adm-card__head">
                      <h2>Page views per day</h2>
                      <span className="small text-muted">Hover a bar for details</span>
                    </div>
                    <div className="adm-card__body">
                      <DailyChart data={data.daily} />
                      <details className="mt-2 small">
                        <summary className="text-muted">Show as table</summary>
                        <div style={{ maxHeight: 260, overflowY: "auto" }}>
                          <table className="adm-table mt-2">
                            <thead>
                              <tr>
                                <th>Date</th>
                                <th className="text-end">Page views</th>
                                <th className="text-end">Visitors</th>
                              </tr>
                            </thead>
                            <tbody>
                              {[...data.daily].reverse().map((d) => (
                                <tr key={d.date}>
                                  <td>{shortDate(d.date, true)}</td>
                                  <td className="text-end">{num.format(d.views)}</td>
                                  <td className="text-end">{num.format(d.visitors)}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </details>
                    </div>
                  </div>
                </div>

                <div className="col-lg-6">
                  <div className="adm-card h-100">
                    <div className="adm-card__head">
                      <h2>Visitors by country</h2>
                      <span className="small text-muted">Page views · share</span>
                    </div>
                    <div className="adm-card__body">
                      <RankedList rows={visibleCountries} total={total} label={(r) => countryName(r.key)} />
                      {countries.length > 10 && (
                        <button type="button" className="btn btn-light btn-sm mt-3" onClick={() => setShowAllCountries((v) => !v)}>
                          {showAllCountries ? "Show top 10" : `Show all ${countries.length} countries`}
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="col-lg-6">
                  <div className="adm-card h-100">
                    <div className="adm-card__head">
                      <h2>Most visited pages</h2>
                    </div>
                    <div className="adm-card__body">
                      <RankedList rows={data.pages} total={total} label={(r) => pageName(r.key)} />
                    </div>
                  </div>
                </div>

                <div className="col-lg-6">
                  <div className="adm-card h-100">
                    <div className="adm-card__head">
                      <h2>Where visitors came from</h2>
                    </div>
                    <div className="adm-card__body">
                      <RankedList rows={data.referrers} total={total} label={(r) => r.key || "Direct / bookmark"} />
                    </div>
                  </div>
                </div>

                <div className="col-lg-6">
                  <div className="adm-card h-100">
                    <div className="adm-card__head">
                      <h2>Devices &amp; browsers</h2>
                    </div>
                    <div className="adm-card__body">
                      <div className="trf-devices mb-3">
                        {["mobile", "desktop", "tablet"].map((key) => {
                          const row = data.devices.find((d) => d.key === key);
                          const pct = deviceTotal ? Math.round(((row?.views ?? 0) / deviceTotal) * 100) : 0;
                          return (
                            <div key={key} className="trf-device">
                              <i className={`fa-solid ${key === "mobile" ? "fa-mobile-screen" : key === "tablet" ? "fa-tablet-screen-button" : "fa-desktop"}`} aria-hidden="true"></i>
                              <strong>{pct}%</strong>
                              <span className="text-capitalize">{key}</span>
                            </div>
                          );
                        })}
                      </div>
                      <RankedList rows={data.browsers} total={total} label={(r) => r.key} />
                    </div>
                  </div>
                </div>
              </div>
            )}

            <p className="small text-muted mt-4 mb-0">
              <i className="fa-solid fa-circle-info me-1"></i>
              Country comes from the hosting provider (Vercel). Visits from search-engine bots and from people who turned on
              “Do Not Track” are not counted. Data is kept for about 13 months.
            </p>
          </>
        )
      )}
    </>
  );
}
