import { Link, useLocation } from "react-router-dom"
import { BookOpen, CalendarCheck, Camera, Gamepad2, Grid3x3, Layers, Newspaper, Sparkles, Target, Trophy } from "lucide-react"

const PLAY_PATHS = ["/month-ahead/play", "/month-ahead/passport", "/month-ahead/bingo", "/month-ahead/bracket", "/month-ahead/lineup", "/month-ahead/weekend", "/month-ahead/frame"]

/** Switches between the parts of The Month Ahead. The games (Play) get their own second row. */
export function DigestNav() {
  const { pathname } = useLocation()
  const inPlay = PLAY_PATHS.includes(pathname)
  const tab =
    "group type-label flex min-h-12 items-center justify-center gap-ds-sm rounded-full px-ds-sm hover:bg-muted aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground md:px-ds-lg"
  const sub =
    "group type-label flex min-h-12 items-center justify-center gap-ds-sm rounded-full border-2 border-transparent px-ds-sm hover:border-foreground aria-[current=page]:border-foreground aria-[current=page]:bg-background md:px-ds-md"
  const dot = "hidden h-2 w-2 rounded-full bg-accent group-aria-[current=page]:block"
  const here = (p: string) => (pathname === p ? "page" : undefined)
  return (
    <nav aria-label="The Month Ahead" className="mx-auto flex max-w-[1400px] flex-col gap-ds-sm px-ds-md pt-ds-md md:px-ds-xl">
      <ul className="grid grid-cols-2 gap-ds-xs rounded-3xl border-2 border-foreground p-ds-xs md:inline-grid md:w-auto md:grid-cols-4 md:self-start md:rounded-full">
        <li>
          <Link to="/month-ahead" aria-current={here("/month-ahead")} className={tab}>
            <Newspaper className="hidden h-4 w-4 sm:block" />
            The Month Ahead
          </Link>
        </li>
        <li>
          <Link to="/month-ahead/plan" aria-current={here("/month-ahead/plan")} className={tab}>
            <CalendarCheck className="hidden h-4 w-4 sm:block" />
            My plan
            <span aria-hidden="true" className={dot} />
          </Link>
        </li>
        <li>
          <Link to="/month-ahead/quiz" aria-current={here("/month-ahead/quiz")} className={tab}>
            <Sparkles className="hidden h-4 w-4 sm:block" />
            Your type
            <span aria-hidden="true" className={dot} />
          </Link>
        </li>
        <li>
          <Link to="/month-ahead/play" aria-current={inPlay ? "page" : undefined} className={tab}>
            <Gamepad2 className="hidden h-4 w-4 sm:block" />
            Play
            <span aria-hidden="true" className={dot} />
          </Link>
        </li>
      </ul>

      {inPlay ? (
        <ul aria-label="Games" className="grid grid-cols-2 gap-ds-xs rounded-3xl bg-muted p-ds-xs md:inline-grid md:w-auto md:grid-cols-6 md:self-start md:rounded-full">
          <li>
            <Link to="/month-ahead/passport" aria-current={here("/month-ahead/passport")} className={sub}>
              <BookOpen className="h-4 w-4" />
              Passport
            </Link>
          </li>
          <li>
            <Link to="/month-ahead/bingo" aria-current={here("/month-ahead/bingo")} className={sub}>
              <Grid3x3 className="h-4 w-4" />
              Bingo
            </Link>
          </li>
          <li>
            <Link to="/month-ahead/bracket" aria-current={here("/month-ahead/bracket")} className={sub}>
              <Trophy className="h-4 w-4" />
              Bracket
            </Link>
          </li>
          <li>
            <Link to="/month-ahead/lineup" aria-current={here("/month-ahead/lineup")} className={sub}>
              <Layers className="h-4 w-4" />
              Lineup
            </Link>
          </li>
          <li>
            <Link to="/month-ahead/weekend" aria-current={here("/month-ahead/weekend")} className={sub}>
              <Target className="h-4 w-4" />
              Your weekend
            </Link>
          </li>
          <li>
            <Link to="/month-ahead/frame" aria-current={here("/month-ahead/frame")} className={sub}>
              <Camera className="h-4 w-4" />
              Add Yours
            </Link>
          </li>
        </ul>
      ) : null}
    </nav>
  )
}
