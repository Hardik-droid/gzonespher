import React, { useMemo, useState } from "react";

// NOTE: Plain React + TailwindCSS (JavaScript, not TypeScript)
// Drop this component into your routes as <CommunityPage />
// Tailwind config assumed; uses default colors with a GZS vibe.

const communitiesMock = [
  { slug: "valorant", name: "Valorant", members: 124523, followed: true },
  { slug: "bgmi", name: "BGMI", members: 212341, followed: true },
  { slug: "fifa", name: "EA FC / FIFA", members: 84532, followed: false },
  { slug: "minecraft", name: "Minecraft", members: 165430, followed: false },
];

const discoverMock = [
  { slug: "apex", name: "Apex Legends" },
  { slug: "cod", name: "Call of Duty" },
  { slug: "cs2", name: "CS2" },
  { slug: "indie", name: "Indie & New Releases" },
];

const trendingRoomsMock = [
  { id: 1, title: "Valorant Scrims Tonight", community: "Valorant", users: 532, tag: "Esports", live: false },
  { id: 2, title: "BGMI Squad LFG • Asia Server", community: "BGMI", users: 311, tag: "LFG", live: false },
  { id: 3, title: "Patch 9.6 Watch Party + Breakdown", community: "EA FC / FIFA", users: 1290, tag: "News", live: true },
];

const streamsMock = [
  { id: 101, title: "Clutch Masters: Semi Finals", host: "@ProPriya", viewers: 5233, game: "Valorant" },
  { id: 102, title: "BGMI Rush Hour Customs", host: "@ToxicFree", viewers: 2201, game: "BGMI" },
];

const lfgMock = [
  { id: 201, game: "Valorant", role: "Controller", rank: "Gold", language: "EN", time: "Now" },
  { id: 202, game: "BGMI", role: "IGL", rank: "Ace", language: "HI", time: "20:00 IST" },
  { id: 203, game: "EA FC", role: "Co-op", rank: "Div 3", language: "EN", time: "22:00 IST" },
];

const newsMock = [
  { id: 301, game: "Valorant", title: "Patch 9.06: Agent balance & map tweaks", ts: "2h" },
  { id: 302, game: "BGMI", title: "Anti-cheat wave bans 14k accounts", ts: "5h" },
  { id: 303, game: "EA FC", title: "TOTW leaks & SBC tracker", ts: "8h" },
];

const questsMock = [
  { id: 401, text: "Join a room and say hello", xp: 50, done: false },
  { id: 402, text: "Post an LFG and match with a squad", xp: 75, done: false },
  { id: 403, text: "Watch a livestream for 10 minutes", xp: 100, done: true },
];

const leaderboardsMock = [
  { id: 501, name: "Global", top: ["@KaranPro", "@ZenAim", "@Roxy" ] },
  { id: 502, name: "India", top: ["@Priya", "@AimGod", "@Tarun" ] },
];

function Pill({ children }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-gray-200 px-3 py-1 text-xs font-medium text-gray-700 dark:border-white/10 dark:text-gray-200">
      {children}
    </span>
  );
}

function Section({ title, action, children }) {
  return (
    <section className="mb-6">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-lg font-semibold tracking-tight text-gray-900 dark:text-white">{title}</h3>
        {action}
      </div>
      <div>{children}</div>
    </section>
  );
}

function Card({ children, className = "" }) {
  return (
    <div className={`rounded-2xl border border-gray-200 bg-white p-4 shadow-sm transition hover:shadow-md dark:border-white/10 dark:bg-zinc-900 ${className}`}>
      {children}
    </div>
  );
}

function CommunityChip({ c }) {
  return (
    <button className="flex w-full items-center justify-between rounded-xl border border-gray-200 bg-white px-3 py-2 text-left text-sm hover:bg-gray-50 dark:border-white/10 dark:bg-zinc-900 dark:hover:bg-zinc-800">
      <span className="flex items-center gap-2">
        <span className="inline-block h-2.5 w-2.5 rounded-full bg-emerald-500" />
        <span className="font-medium text-gray-900 dark:text-white">{c.name}</span>
      </span>
      <span className="text-xs text-gray-500">{Intl.NumberFormat().format(c.members)} members</span>
    </button>
  );
}

function RoomRow({ r }) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-gray-200 bg-white px-4 py-3 hover:bg-gray-50 dark:border-white/10 dark:bg-zinc-900 dark:hover:bg-zinc-800">
      <div className="min-w-0">
        <div className="truncate text-sm font-semibold text-gray-900 dark:text-white">{r.title}</div>
        <div className="mt-0.5 flex items-center gap-2 text-xs text-gray-500">
          <Pill>{r.tag}</Pill>
          <span>•</span>
          <span>{r.community}</span>
          <span>•</span>
          <span>{r.users} online</span>
          {r.live && <Pill>LIVE</Pill>}
        </div>
      </div>
      <button className="rounded-xl bg-emerald-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-emerald-700">Join</button>
    </div>
  );
}

function StreamCard({ s }) {
  return (
    <Card>
      <div className="flex items-start justify-between">
        <div>
          <div className="text-sm font-semibold text-gray-900 dark:text-white">{s.title}</div>
          <div className="mt-1 text-xs text-gray-500">{s.host} • {s.game}</div>
        </div>
        <Pill>{s.viewers.toLocaleString()} watching</Pill>
      </div>
      <div className="mt-3 h-32 w-full rounded-lg bg-gray-100 dark:bg-zinc-800" />
      <div className="mt-3 flex items-center gap-2">
        <button className="rounded-xl bg-gray-900 px-3 py-1.5 text-sm font-semibold text-white hover:bg-black dark:bg-white dark:text-black dark:hover:bg-white/90">Watch</button>
        <button className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-sm font-semibold text-amber-800 hover:bg-amber-100 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-300">SuperChat</button>
      </div>
    </Card>
  );
}

function LfgRow({ l }) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-gray-200 bg-white px-4 py-3 hover:bg-gray-50 dark:border-white/10 dark:bg-zinc-900 dark:hover:bg-zinc-800">
      <div className="text-sm text-gray-700 dark:text-gray-200">
        <span className="font-semibold text-gray-900 dark:text-white">{l.game}</span>{" "}
        looking for <span className="font-medium">{l.role}</span> • rank {l.rank} • {l.language} • {l.time}
      </div>
      <div className="flex items-center gap-2">
        <button className="rounded-xl bg-emerald-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-emerald-700">Join voice</button>
        <button className="rounded-xl border border-gray-300 px-3 py-1.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 dark:border-white/10 dark:text-gray-200 dark:hover:bg-zinc-800">Profile</button>
      </div>
    </div>
  );
}

function QuestItem({ q }) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-white px-3 py-2 dark:border-white/10 dark:bg-zinc-900">
      <div className="text-sm text-gray-700 dark:text-gray-200">{q.text}</div>
      <div className="flex items-center gap-2">
        <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300">+{q.xp} XP</span>
        {q.done ? (
          <span className="text-xs text-emerald-600">Done</span>
        ) : (
          <button className="rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-indigo-700">Do</button>
        )}
      </div>
    </div>
  );
}

export default function CommunityPage() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");

  const filteredRooms = useMemo(() => {
    const q = query.toLowerCase();
    return trendingRoomsMock.filter((r) =>
      (filter === "All" || r.tag === filter) &&
      (r.title.toLowerCase().includes(q) || r.community.toLowerCase().includes(q))
    );
  }, [query, filter]);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 dark:bg-zinc-950 dark:text-white">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/80 backdrop-blur dark:border-white/10 dark:bg-zinc-950/80">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 rounded-xl bg-gray-900 px-3 py-1.5 text-white dark:bg-white dark:text-black">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-emerald-400" />
              <span className="text-sm font-bold">GZoneSphere</span>
            </div>
            <nav className="hidden items-center gap-4 md:flex">
              <a href="#" className="text-sm text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white">Community</a>
              <a href="#" className="text-sm text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white">News</a>
              <a href="#" className="text-sm text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white">Events</a>
              <a href="#" className="text-sm text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white">Careers</a>
            </nav>
          </div>
          <div className="flex flex-1 items-center gap-3">
            <div className="relative mx-auto hidden w-full max-w-md md:block">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search rooms, streams, threads, LFG…"
                className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-2.5 pl-10 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-400 dark:border-white/10 dark:bg-zinc-900"
              />
              <span className="pointer-events-none absolute left-3 top-2.5 text-gray-400">🔎</span>
            </div>
            <button className="rounded-2xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">Create</button>
            <button className="hidden rounded-2xl border border-gray-200 px-3 py-2 text-sm hover:bg-gray-50 dark:border-white/10 dark:hover:bg-zinc-900 md:block">Notifications</button>
            <button className="hidden rounded-2xl border border-gray-200 px-3 py-2 text-sm hover:bg-gray-50 dark:border-white/10 dark:hover:bg-zinc-900 md:block">Profile</button>
          </div>
        </div>
      </header>

      {/* Body */}
      <main className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-6 md:grid-cols-12">
        {/* Left rail */}
        <aside className="md:col-span-3">
          <Section title="Your Communities" action={<a className="text-sm font-semibold text-emerald-600 hover:underline" href="#">Manage</a>}>
            <div className="space-y-2">
              {communitiesMock.map((c) => (
                <CommunityChip key={c.slug} c={c} />
              ))}
            </div>
          </Section>

          <Section title="Discover" action={<a className="text-sm font-semibold text-emerald-600 hover:underline" href="#">See all</a>}>
            <div className="grid grid-cols-2 gap-2">
              {discoverMock.map((d) => (
                <button key={d.slug} className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-left text-sm hover:bg-gray-50 dark:border-white/10 dark:bg-zinc-900 dark:hover:bg-zinc-800">{d.name}</button>
              ))}
            </div>
          </Section>

          <Section title="Filters">
            <div className="flex flex-wrap gap-2">
              {['All','Esports','LFG','News'].map((f) => (
                <button key={f} onClick={() => setFilter(f)} className={`rounded-full px-3 py-1 text-xs font-semibold ${filter===f ? 'bg-gray-900 text-white dark:bg-white dark:text-black' : 'border border-gray-300 text-gray-700 hover:bg-gray-50 dark:border-white/10 dark:text-gray-200 dark:hover:bg-zinc-800'}`}>{f}</button>
              ))}
            </div>
          </Section>
        </aside>

        {/* Center feed */}
        <section className="md:col-span-6">
          <Section title="Trending Rooms" action={<a className="text-sm font-semibold text-emerald-600 hover:underline" href="#">View all</a>}>
            <div className="space-y-3">
              {filteredRooms.map((r) => (
                <RoomRow key={r.id} r={r} />
              ))}
              {filteredRooms.length === 0 && (
                <Card>
                  <div className="text-sm text-gray-600 dark:text-gray-300">No rooms match your filters. Try clearing search or switching a tab.</div>
                </Card>
              )}
            </div>
          </Section>

          <Section title="Live & Upcoming Streams" action={<a className="text-sm font-semibold text-emerald-600 hover:underline" href="#">Browse streams</a>}>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {streamsMock.map((s) => (
                <StreamCard key={s.id} s={s} />
              ))}
            </div>
          </Section>

          <Section title="Looking For Group (LFG)" action={<button className="rounded-xl bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-indigo-700">Post LFG</button>}>
            <div className="space-y-3">
              {lfgMock.map((l) => (
                <LfgRow key={l.id} l={l} />
              ))}
            </div>
          </Section>

          <Section title="News & Patch Notes" action={<a className="text-sm font-semibold text-emerald-600 hover:underline" href="#">All news</a>}>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {newsMock.map((n) => (
                <Card key={n.id}>
                  <div className="text-xs text-gray-500">{n.game} • {n.ts} ago</div>
                  <div className="mt-1 text-sm font-semibold text-gray-900 dark:text-white">{n.title}</div>
                  <div className="mt-2 h-20 rounded-lg bg-gray-100 dark:bg-zinc-800" />
                  <div className="mt-3 flex items-center gap-2">
                    <button className="rounded-xl bg-gray-900 px-3 py-1.5 text-sm font-semibold text-white hover:bg-black dark:bg-white dark:text-black dark:hover:bg-white/90">Read</button>
                    <Pill>Patch</Pill>
                  </div>
                </Card>
              ))}
            </div>
          </Section>
        </section>

        {/* Right rail */}
        <aside className="md:col-span-3">
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold">Your Level</div>
                <div className="text-xs text-gray-500">Hustler • 62% to Extreme</div>
              </div>
              <div className="relative h-14 w-14">
                <svg viewBox="0 0 36 36" className="h-14 w-14">
                  <path className="text-gray-200 dark:text-white/10" stroke="currentColor" strokeWidth="3" fill="none" d="M18 2 a 16 16 0 1 1 0 32 a 16 16 0 1 1 0 -32" />
                  <path className="text-emerald-500" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" d="M18 2 a 16 16 0 1 1 0 32 a 16 16 0 1 1 0 -32" style={{ strokeDasharray: 100, strokeDashoffset: 38 }} />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center text-xs font-bold text-emerald-600">62%</div>
              </div>
            </div>
            <div className="mt-3 space-y-2">
              {questsMock.map((q) => (
                <QuestItem key={q.id} q={q} />
              ))}
            </div>
          </Card>

          <Section title="Leaderboards" action={<a className="text-sm font-semibold text-emerald-600 hover:underline" href="#">View</a>}>
            <div className="space-y-2">
              {leaderboardsMock.map(lb => (
                <Card key={lb.id}>
                  <div className="mb-1 text-sm font-semibold">{lb.name}</div>
                  <ol className="list-decimal pl-5 text-sm text-gray-700 dark:text-gray-200">
                    {lb.top.map((u, i) => (<li key={i} className="py-0.5">{u}</li>))}
                  </ol>
                </Card>
              ))}
            </div>
          </Section>

          <Section title="Events Tonight" action={<a className="text-sm font-semibold text-emerald-600 hover:underline" href="#">Calendar</a>}>
            <div className="space-y-2">
              <Card>
                <div className="text-sm font-semibold">Valorant Scrim (9:00 PM IST)</div>
                <div className="mt-1 text-xs text-gray-500">Esports Room • 120 RSVP</div>
                <div className="mt-2 flex items-center gap-2">
                  <button className="rounded-xl bg-emerald-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-emerald-700">RSVP</button>
                  <button className="rounded-xl border border-gray-300 px-3 py-1.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 dark:border-white/10 dark:text-gray-200 dark:hover:bg-zinc-800">Details</button>
                </div>
              </Card>
              <Card>
                <div className="text-sm font-semibold">Patch 9.06 Watch Party (10:30 PM)</div>
                <div className="mt-1 text-xs text-gray-500">News Room • 340 waiting</div>
                <div className="mt-2 flex items-center gap-2">
                  <button className="rounded-xl bg-emerald-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-emerald-700">Set reminder</button>
                  <button className="rounded-xl border border-gray-300 px-3 py-1.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 dark:border-white/10 dark:text-gray-200 dark:hover:bg-zinc-800">Details</button>
                </div>
              </Card>
            </div>
          </Section>

          <Section title="Careers & Mentorship" action={<a className="text-sm font-semibold text-emerald-600 hover:underline" href="#">See all</a>}>
            <Card>
              <div className="text-sm font-semibold">Esports Analyst Intern</div>
              <div className="mt-1 text-xs text-gray-500">Remote • Stipend</div>
              <div className="mt-2 flex items-center gap-2">
                <button className="rounded-xl bg-gray-900 px-3 py-1.5 text-sm font-semibold text-white hover:bg-black dark:bg-white dark:text-black dark:hover:bg-white/90">Apply</button>
                <button className="rounded-xl border border-gray-300 px-3 py-1.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 dark:border-white/10 dark:text-gray-200 dark:hover:bg-zinc-800">Mentors</button>
              </div>
            </Card>
          </Section>
        </aside>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white py-6 text-sm text-gray-600 dark:border-white/10 dark:bg-zinc-950 dark:text-gray-300">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4">
          <div>© {new Date().getFullYear()} GZoneSphere — The Gaming Universe</div>
          <div className="flex items-center gap-4">
            <a href="#" className="hover:text-gray-900 dark:hover:text-white">Terms</a>
            <a href="#" className="hover:text-gray-900 dark:hover:text-white">Privacy</a>
            <a href="#" className="hover:text-gray-900 dark:hover:text-white">Help</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
