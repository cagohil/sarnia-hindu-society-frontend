import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useFetch } from "../../lib/useFetch";
import { timeAgo } from "../../lib/format";
import { ErrorNote, Loading, PageHeader } from "../components/ui";
import { describeAction } from "./Logs";

const STAT_CARDS = [
  { key: "viewsLast7Days", label: "Page views (7 days)", icon: "fa-solid fa-chart-column", to: "/manage/traffic", permission: "traffic" },
  { key: "upcomingEvents", label: "Upcoming events", icon: "fa-solid fa-calendar-days", to: "/manage/events", permission: "events" },
  { key: "albums", label: "Photo albums", icon: "fa-solid fa-images", to: "/manage/gallery", permission: "gallery" },
  { key: "photos", label: "Photos", icon: "fa-solid fa-camera", to: "/manage/gallery", permission: "gallery" },
  { key: "members", label: "Board members", icon: "fa-solid fa-user-tie", to: "/manage/board-members", permission: "members" },
  { key: "resources", label: "Resource links", icon: "fa-solid fa-link", to: "/manage/resources", permission: "resources" },
  { key: "schedule", label: "Schedule items", icon: "fa-solid fa-clock", to: "/manage/schedule", permission: "schedule" },
  { key: "newQueries", label: "New queries", icon: "fa-solid fa-envelope", to: "/manage/queries", permission: "queries" },
  { key: "users", label: "Users", icon: "fa-solid fa-users", to: "/manage/users", managersOnly: true },
];

const QUICK_ACTIONS = [
  { label: "Add an event", icon: "fa-solid fa-plus", to: "/manage/events/new", permission: "events" },
  { label: "Upload photos", icon: "fa-solid fa-cloud-arrow-up", to: "/manage/gallery", permission: "gallery" },
  { label: "Read queries", icon: "fa-solid fa-envelope-open-text", to: "/manage/queries", permission: "queries" },
  { label: "Add a user", icon: "fa-solid fa-user-plus", to: "/manage/users", managersOnly: true },
];

export default function DashboardHome() {
  const { user, can, isSuperAdmin, manageableRoles } = useAuth();
  const { data, loading, error, reload } = useFetch("/dashboard", { auth: true });
  const allowed = (item) => (item.managersOnly ? manageableRoles.length > 0 : !item.permission || can(item.permission));
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <>
      <PageHeader
        title={`${greeting}${user.name ? `, ${user.name.split(" ")[0]}` : ""}`}
        subtitle="Here is what is happening on the Sarnia Hindu Society website."
      />
      <ErrorNote error={error} onRetry={reload} />
      {loading && !data ? (
        <Loading />
      ) : (
        data && (
          <>
            <div className="adm-stats">
              {STAT_CARDS.filter(allowed)
                .filter((c) => data[c.key] !== undefined)
                .map((card) => (
                  <Link key={card.key} to={card.to} className="adm-card adm-stat">
                    <span className="adm-stat__icon">
                      <i className={card.icon}></i>
                    </span>
                    <span>
                      <span className="adm-stat__value d-block">{data[card.key]}</span>
                      <span className="adm-stat__label">{card.label}</span>
                    </span>
                  </Link>
                ))}
            </div>

            <div className="row g-4">
              <div className="col-lg-4">
                <div className="adm-card h-100">
                  <div className="adm-card__head">
                    <h2>Quick actions</h2>
                  </div>
                  <div className="adm-card__body d-grid gap-2">
                    {QUICK_ACTIONS.filter(allowed).map((a) => (
                      <Link key={a.label} to={a.to} className="btn btn-light text-start">
                        <i className={`${a.icon} me-2`} style={{ color: "#ad603a" }}></i>
                        {a.label}
                      </Link>
                    ))}
                    <a href="/" target="_blank" rel="noopener noreferrer" className="btn btn-light text-start">
                      <i className="fa-solid fa-globe me-2" style={{ color: "#ad603a" }}></i>
                      Open the website
                    </a>
                  </div>
                </div>
              </div>
              <div className="col-lg-8">
                <div className="adm-card h-100">
                  <div className="adm-card__head">
                    <h2>{isSuperAdmin ? "Recent activity" : "Your recent activity"}</h2>
                    {can("logs") && (
                      <Link to="/manage/logs" className="small" style={{ color: "#ad603a" }}>
                        View all logs →
                      </Link>
                    )}
                  </div>
                  {data.recentLogs?.length ? (
                    <table className="adm-table">
                      <tbody>
                        {data.recentLogs.map((log) => {
                          const info = describeAction(log.action);
                          return (
                            <tr key={log._id}>
                              <td style={{ width: 36 }}>
                                <i className={info.icon} style={{ color: info.color }}></i>
                              </td>
                              <td>
                                <div className="fw-semibold">{log.summary || info.label}</div>
                                <div className="small text-muted">{log.userName || log.userEmail}</div>
                              </td>
                              <td className="text-end text-muted small text-nowrap">{timeAgo(log.createdAt)}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  ) : (
                    <div className="adm-empty py-4">No activity yet.</div>
                  )}
                </div>
              </div>
            </div>
          </>
        )
      )}
    </>
  );
}
