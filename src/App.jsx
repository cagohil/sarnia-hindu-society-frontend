import "./App.css";
import "bootstrap/dist/css/bootstrap.min.css";
import "./theme.css";
import "./styles/public.css";
import "react-toastify/dist/ReactToastify.css";

import { lazy, Suspense, useEffect } from "react";
import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { ToastContainer } from "react-toastify";

import { AuthProvider } from "./context/AuthContext";
import Header from "./components/header";
import Footer from "./components/footer";
import Loader from "./components/Loader";
import { usePageTracking } from "./lib/tracking";

import Home from "./pages";
import AboutCityOfSarnia from "./pages/about-city-of-sarnia";
import WhatWeDo from "./pages/what-we-do";
import BoardOfDirectors from "./pages/board-of-directors";
import Education from "./pages/education";
import AartiAudios from "./pages/aarti-audios";
import SHSBhajanBook from "./pages/shs-bhajan-book";
import Schedule from "./pages/monthly-mandir-schedule";
import MandirRentals from "./pages/mandir-rentals";
import Events from "./pages/upcoming-events";
import Donation from "./pages/donation";
import Contact from "./pages/contact";
import Membership from "./pages/membership";
import SanatanKids from "./pages/sanatan-kids";
import ResourceLinks from "./pages/resources";
import PhotoGallery from "./pages/photo-gallery";
import GalleryAlbum from "./pages/gallery-album";
import Login from "./pages/login";

// The dashboard is loaded only when someone opens it, so visitors download less.
const RequireAuth = lazy(() => import("./admin/AdminLayout").then((m) => ({ default: m.RequireAuth })));
const Guard = lazy(() => import("./admin/AdminLayout").then((m) => ({ default: m.Guard })));
const DashboardHome = lazy(() => import("./admin/pages/DashboardHome"));
const AdminEvents = lazy(() => import("./admin/pages/Events"));
const EventEditor = lazy(() => import("./admin/pages/EventEditor"));
const AdminGallery = lazy(() => import("./admin/pages/Gallery"));
const AlbumDetail = lazy(() => import("./admin/pages/AlbumDetail"));
const BoardMembers = lazy(() => import("./admin/pages/BoardMembers"));
const AdminResources = lazy(() => import("./admin/pages/Resources"));
const AdminSchedule = lazy(() => import("./admin/pages/Schedule"));
const Queries = lazy(() => import("./admin/pages/Queries"));
const Users = lazy(() => import("./admin/pages/Users"));
const Logs = lazy(() => import("./admin/pages/Logs"));
const Traffic = lazy(() => import("./admin/pages/Traffic"));
const Profile = lazy(() => import("./admin/pages/Profile"));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function PublicLayout() {
  usePageTracking();
  return (
    <div className="mainDiv">
      <Header />
      <main>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

const guarded = (element, permission, managersOnly) => (
  <Guard permission={permission} managersOnly={managersOnly}>
    {element}
  </Guard>
);

function App() {
  return (
    <AuthProvider>
      <ScrollToTop />
      <ToastContainer position="bottom-right" autoClose={3000} newestOnTop />
      <Suspense fallback={<Loader />}>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/events" element={<Events />} />
            <Route path="/sanatan-kids" element={<SanatanKids />} />
            <Route path="/schedule" element={<Schedule />} />
            <Route path="/membership" element={<Membership />} />
            <Route path="/gallery" element={<PhotoGallery />} />
            <Route path="/gallery/:slug" element={<GalleryAlbum />} />
            <Route path="/about-city-of-sarnia" element={<AboutCityOfSarnia />} />
            <Route path="/what-we-do" element={<WhatWeDo />} />
            <Route path="/board-of-directors-and-other-function" element={<BoardOfDirectors />} />
            <Route path="/education" element={<Education />} />
            <Route path="/aarti-audios" element={<AartiAudios />} />
            <Route path="/shs-bhajan-book" element={<SHSBhajanBook />} />
            <Route path="/mandir-rentals" element={<MandirRentals />} />
            <Route path="/donation" element={<Donation />} />
            <Route path="/resources" element={<ResourceLinks />} />
            <Route path="*" element={<Home />} />
          </Route>

          <Route path="/login" element={<Login />} />

          {/* Old address: send it to the new one. */}
          <Route path="/dashboard/*" element={<Navigate to="/manage/dashboard" replace />} />

          <Route path="/manage" element={<RequireAuth />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<DashboardHome />} />
            <Route path="events" element={guarded(<AdminEvents />, "events")} />
            <Route path="events/new" element={guarded(<EventEditor />, "events")} />
            <Route path="events/:id" element={guarded(<EventEditor />, "events")} />
            <Route path="gallery" element={guarded(<AdminGallery />, "gallery")} />
            <Route path="gallery/:id" element={guarded(<AlbumDetail />, "gallery")} />
            <Route path="board-members" element={guarded(<BoardMembers />, "members")} />
            <Route path="resources" element={guarded(<AdminResources />, "resources")} />
            <Route path="schedule" element={guarded(<AdminSchedule />, "schedule")} />
            <Route path="queries" element={guarded(<Queries />, "queries")} />
            <Route path="traffic" element={guarded(<Traffic />, "traffic")} />
            <Route path="users" element={guarded(<Users />, null, true)} />
            <Route path="logs" element={guarded(<Logs />, "logs")} />
            <Route path="profile" element={<Profile />} />
          </Route>
        </Routes>
      </Suspense>
    </AuthProvider>
  );
}

export default App;
