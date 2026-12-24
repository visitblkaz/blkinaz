import { useEffect } from "react"
import { ThemeProvider } from "next-themes"
import { IconContext } from "@phosphor-icons/react"
import { BrowserRouter, Route, Routes } from "./lib/router"
import { DataProvider, useSiteData } from "./lib/store"
import { Analytics } from "./lib/analytics"
import Index from "./pages/Index"
import Porch from "./pages/Porch"
import Digest from "./pages/Digest"
import DigestPassport from "./pages/DigestPassport"
import DigestBingo from "./pages/DigestBingo"
import DigestPlan from "./pages/DigestPlan"
import DigestPick from "./pages/DigestPick"
import MyPlan from "./pages/MyPlan"
import DigestQuiz from "./pages/DigestQuiz"
import DigestPlay from "./pages/DigestPlay"
import DigestBracket from "./pages/DigestBracket"
import DigestFrame from "./pages/DigestFrame"
import DigestLineup from "./pages/DigestLineup"
import DigestWeekend from "./pages/DigestWeekend"
import Events from "./pages/Events"
import EventDetail from "./pages/EventDetail"
import EventCategory from "./pages/EventCategory"
import EventsWeekend from "./pages/EventsWeekend"
import { door } from "./lib/doors"
import Visit from "./pages/Visit"
import BucketList from "./pages/BucketList"
import Directory from "./pages/Directory"
import DirectoryCategory from "./pages/DirectoryCategory"
import CityPage from "./pages/CityPage"
import ListingPage from "./pages/ListingPage"
import Kids from "./pages/Kids"
import Submit from "./pages/Submit"
import Alerts from "./pages/Alerts"
import Privacy from "./pages/Privacy"
import Terms from "./pages/Terms"
import Search from "./pages/Search"
import Admin from "./pages/Admin"
import NotFound from "./pages/NotFound"
import SeasonPage from "./pages/SeasonPage"
import { Navigate, useLocation } from "react-router-dom"

/** Old /digest links now go to The Month Ahead. */
function OldMonthPath() {
  const { pathname, search } = useLocation()
  return <Navigate to={`${pathname.replace(/^\/digest/, "/month-ahead")}${search}`} replace />
}

/** Public site. */
function PublicSite() {
  const { version } = useSiteData()
  return (
    <Routes key={version}>
      {/* blkinaz.com → porch, thisweekinblkaz.com → events, visitblkaz.com → Visit Black Arizona */}
      <Route path="/" element={door === "thisweek" ? <Events /> : door === "porch" ? <Porch /> : <Index />} />
      <Route path="/hub" element={<Index />} />
      <Route path="/porch" element={<Porch />} />
      <Route path="/month-ahead" element={<Digest />} />
      <Route path="/month-ahead/passport" element={<DigestPassport />} />
      <Route path="/month-ahead/bingo" element={<DigestBingo />} />
      <Route path="/month-ahead/plan" element={<DigestPlan />} />
      <Route path="/my-plan" element={<MyPlan />} />
      <Route path="/month-ahead/pick" element={<DigestPick />} />
      <Route path="/month-ahead/quiz" element={<DigestQuiz />} />
      <Route path="/month-ahead/play" element={<DigestPlay />} />
      <Route path="/month-ahead/bracket" element={<DigestBracket />} />
      <Route path="/month-ahead/frame" element={<DigestFrame />} />
      <Route path="/month-ahead/lineup" element={<DigestLineup />} />
      <Route path="/month-ahead/weekend" element={<DigestWeekend />} />
      <Route path="/digest" element={<OldMonthPath />} />
      <Route path="/digest/*" element={<OldMonthPath />} />
      <Route path="/this-week" element={<Events />} />
      <Route path="/events" element={<Events />} />
      <Route path="/events/this-weekend" element={<EventsWeekend />} />
      <Route path="/events/mlk-weekend" element={<SeasonPage id="mlk" />} />
      <Route path="/events/black-history-month" element={<SeasonPage id="bhm" />} />
      <Route path="/events/all-star-weekend" element={<SeasonPage id="allstar" />} />
      <Route path="/events/in/:city" element={<Events />} />
      <Route path="/events/:category" element={<EventCategory />} />
      <Route path="/events/:category/in/:city" element={<EventCategory />} />
      <Route path="/events/:category/:slug" element={<EventDetail />} />
      <Route path="/directory" element={<Directory />} />
      <Route path="/visit" element={<Visit />} />
      <Route path="/visit/bucket-list" element={<BucketList />} />
      <Route path="/directory/:category" element={<DirectoryCategory />} />
      <Route path="/directory/:category/:city" element={<DirectoryCategory />} />
      <Route path="/city/:city" element={<CityPage />} />
      <Route path="/listing/:slug" element={<ListingPage />} />
      <Route path="/kids" element={<Kids />} />
      <Route path="/submit" element={<Submit />} />
      <Route path="/alerts" element={<Alerts />} />
      <Route path="/privacy" element={<Privacy />} />
      <Route path="/terms" element={<Terms />} />
      <Route path="/search" element={<Search />} />
      {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

export default function App() {
  useEffect(() => {
    if ("serviceWorker" in navigator && import.meta.env.PROD) {
      navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => undefined)
    }
  }, [])

  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
      <IconContext.Provider value={{ weight: "duotone" }}>
      <DataProvider>
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <Analytics />
          <Routes>
            <Route path="/admin" element={<Admin />} />
            <Route path="*" element={<PublicSite />} />
          </Routes>
        </BrowserRouter>
      </DataProvider>
      </IconContext.Provider>
    </ThemeProvider>
  )
}
