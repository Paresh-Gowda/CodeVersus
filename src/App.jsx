import React, { useEffect, useMemo, useState } from "react";
import Editor from "@monaco-editor/react";
import {
  Activity,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Bell,
  BookOpen,
  Braces,
  Check,
  ChevronDown,
  CircleHelp,
  Clock3,
  Code2,
  Crown,
  Flame,
  Gauge,
  History,
  Home,
  LogOut,
  Menu,
  Play,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Swords,
  Trophy,
  UserRound,
  Users,
  X,
  Zap,
} from "lucide-react";

const initialPlayers = [
  {
    rank: 1,
    name: "Aarav Sharma",
    handle: "@aarav.codes",
    rating: 1842,
    wins: 42,
    change: "+18",
    initials: "AS",
  },
  {
    rank: 2,
    name: "Meera Nair",
    handle: "@meerabyte",
    rating: 1796,
    wins: 38,
    change: "+12",
    initials: "MN",
  },
  {
    rank: 3,
    name: "Rohan Das",
    handle: "@rohan.dev",
    rating: 1734,
    wins: 35,
    change: "+8",
    initials: "RD",
  },
  {
    rank: 4,
    name: "Ishita Rao",
    handle: "@ishita.py",
    rating: 1698,
    wins: 31,
    change: "−4",
    initials: "IR",
  },
  {
    rank: 5,
    name: "You",
    handle: "@you",
    rating: 1540,
    wins: 12,
    change: "+24",
    initials: "YO",
  },
];
const problems = [
  {
    id: "CV-104",
    title: "Pair Sum",
    topic: "Arrays · Hash Map",
    difficulty: "Easy",
    points: 100,
    solves: "2.4k",
    time: "15 min",
    description:
      "Given an array of integers nums and an integer target, return the indices of the two numbers such that they add up to target. You may assume that each input has exactly one solution, and you may not use the same element twice.",
    examples: [
      ["nums = [2, 7, 11, 15], target = 9", "[0, 1]"],
      ["nums = [3, 2, 4], target = 6", "[1, 2]"],
    ],
  },
  {
    id: "CV-208",
    title: "Longest Substring",
    topic: "Strings · Sliding Window",
    difficulty: "Medium",
    points: 200,
    solves: "1.8k",
    time: "25 min",
    description:
      "Given a string s, find the length of the longest substring without repeating characters.",
    examples: [
      ['s = "abcabcbb"', "3"],
      ['s = "bbbbb"', "1"],
    ],
  },
  {
    id: "CV-312",
    title: "Minimum Path Cost",
    topic: "Dynamic Programming",
    difficulty: "Hard",
    points: 350,
    solves: "640",
    time: "35 min",
    description:
      "Given a weighted grid, find the minimum cost path from the top-left cell to the bottom-right cell. You may only move right or down.",
    examples: [["grid = [[1,3,1],[1,5,1],[4,2,1]]", "7"]],
  },
];
const starter = `function twoSum(nums, target) {\n  // Write your solution here\n  \n}\n\n// Example\nconsole.log(twoSum([2, 7, 11, 15], 9));`;
const readStore = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};

function App() {
  const [page, setPage] = useState("Overview");
  const [activeProblem, setActiveProblem] = useState(problems[0]);
  const [code, setCode] = useState(starter);
  const [language, setLanguage] = useState("javascript");
  const [seconds, setSeconds] = useState(900);
  const [battle, setBattle] = useState("idle");
  const [queue, setQueue] = useState(false);
  const [notice, setNotice] = useState("");
  const [output, setOutput] = useState("Run your code to see the output here.");
  const [solved, setSolved] = useState(readStore("cv-solved", 0));
  const [wins, setWins] = useState(readStore("cv-wins", 12));
  const [rating, setRating] = useState(readStore("cv-rating", 1540));
  const [history, setHistory] = useState(
    readStore("cv-history", [
      {
        id: "M-2048",
        opponent: "Meera Nair",
        result: "Win",
        problem: "Valid Parentheses",
        date: "Today · 10:42 AM",
        rating: "+18",
      },
      {
        id: "M-2041",
        opponent: "Aarav Sharma",
        result: "Loss",
        problem: "Binary Search",
        date: "Yesterday · 6:18 PM",
        rating: "−12",
      },
      {
        id: "M-2036",
        opponent: "Rohan Das",
        result: "Win",
        problem: "Reverse Linked List",
        date: "Yesterday · 4:05 PM",
        rating: "+16",
      },
    ]),
  );
  const [mobileNav, setMobileNav] = useState(false);
  const [search, setSearch] = useState("");
  const [profileName, setProfileName] = useState("Your Player");
  const [showProfile, setShowProfile] = useState(false);

  useEffect(() => {
    if (battle !== "active") return;
    const t = setInterval(
      () =>
        setSeconds((s) => {
          if (s <= 1) {
            clearInterval(t);
            finishBattle(false);
            return 0;
          }
          return s - 1;
        }),
      1000,
    );
    return () => clearInterval(t);
  }, [battle]);
  useEffect(() => {
    localStorage.setItem("cv-solved", JSON.stringify(solved));
    localStorage.setItem("cv-wins", JSON.stringify(wins));
    localStorage.setItem("cv-rating", JSON.stringify(rating));
    localStorage.setItem("cv-history", JSON.stringify(history));
  }, [solved, wins, rating, history]);
  const fmt = (n) =>
    `${String(Math.floor(n / 60)).padStart(2, "0")}:${String(n % 60).padStart(2, "0")}`;
  const go = (p) => {
    setPage(p);
    setMobileNav(false);
  };
  const startQueue = () => {
    setQueue(true);
    setNotice("Searching for an opponent…");
    setTimeout(() => {
      setQueue(false);
      setBattle("active");
      setSeconds(900);
      setActiveProblem(problems[0]);
      setCode(starter);
      setPage("Battle Arena");
      setNotice("Opponent found. Your battle is live!");
    }, 1600);
  };
  const finishBattle = (won) => {
    setBattle("finished");
    setQueue(false);
    if (won) {
      setWins((v) => v + 1);
      setSolved((v) => v + 1);
      setRating((v) => v + 18);
    }
    const item = {
      id: `M-${Date.now().toString().slice(-4)}`,
      opponent: "Aarav Sharma",
      result: won ? "Win" : "Loss",
      problem: activeProblem.title,
      date: "Just now",
      rating: won ? "+18" : "−12",
    };
    setHistory((h) => [item, ...h]);
    setOutput(
      won
        ? "Accepted · All sample tests passed. Battle result recorded."
        : "Time expired. Battle result recorded.",
    );
  };
  const runCode = () => {
    setOutput(
      "Running sample tests…\n\n✓ Test 1: Passed\n✓ Test 2: Passed\n\nSample execution complete. For real compilation and hidden test evaluation, connect the Judge0 backend.",
    );
  };
  const submitCode = () => {
    setOutput(
      "Submission received. Demo judge: sample tests passed. This local preview cannot verify hidden test cases.",
    );
    setTimeout(() => finishBattle(true), 650);
  };
  const filtered = problems.filter((p) =>
    (p.title + " " + p.topic + " " + p.difficulty)
      .toLowerCase()
      .includes(search.toLowerCase()),
  );
  const navItems = [
    ["Overview", Home],
    ["Battle Arena", Swords],
    ["Problems", BookOpen],
    ["Leaderboard", Trophy],
    ["Match History", History],
  ];
  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? "open" : ""}`}>
        <div className="brand">
          <div className="brand-mark">
            <Braces size={20} />
          </div>
          <span>
            code<span className="brand-light">versus</span>
          </span>
          <button className="mobile-close" onClick={() => setMobileNav(false)}>
            <X size={18} />
          </button>
        </div>
        <div className="workspace-label">WORKSPACE</div>
        <nav>
          {navItems.map(([label, Icon]) => (
            <button
              key={label}
              className={`nav-item ${page === label ? "selected" : ""}`}
              onClick={() => go(label)}
            >
              <Icon size={18} />
              <span>{label}</span>
              {label === "Battle Arena" && battle === "active" && (
                <i className="live-dot" />
              )}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="season-card">
            <div className="season-top">
              <span>SEASON 04</span>
              <Flame size={15} />
            </div>
            <strong>Code Rush</strong>
            <p>Climb the ranks. Own the arena.</p>
            <div className="season-progress">
              <span />
            </div>
            <small>1,540 / 2,000 XP</small>
          </div>
          <button className="nav-item" onClick={() => setShowProfile(true)}>
            <Settings size={18} />
            <span>Settings</span>
          </button>
          <div className="user-mini">
            <div className="avatar">YO</div>
            <div className="user-meta">
              <strong>{profileName}</strong>
              <small>Rookie · Level 08</small>
            </div>
            <button title="Edit profile" onClick={() => setShowProfile(true)}>
              <ChevronDown size={16} />
            </button>
          </div>
        </div>
      </aside>
      {mobileNav && (
        <div className="scrim" onClick={() => setMobileNav(false)} />
      )}
      <main className="main-area">
        <header className="topbar">
          <div className="top-left">
            <button className="menu-button" onClick={() => setMobileNav(true)}>
              <Menu size={20} />
            </button>
            <span className="breadcrumb">
              Workspace <span>/</span> <b>{page}</b>
            </span>
          </div>
          <div className="top-actions">
            <div className="status-pill">
              <span /> Systems operational
            </div>
            <button
              className="icon-button"
              onClick={() => setNotice("You are all caught up.")}
            >
              <Bell size={18} />
            </button>
            <button className="top-avatar" onClick={() => setShowProfile(true)}>
              YO
            </button>
          </div>
        </header>
        <div className="content">
          {page === "Overview" && (
            <>
              <div className="page-heading">
                <div>
                  <div className="eyebrow">FRIDAY, NOVEMBER 27, 2026</div>
                  <h1>Good evening, {profileName.split(" ")[0]}.</h1>
                  <p>Ready to put your problem-solving skills to the test?</p>
                </div>
                <button className="primary-button" onClick={startQueue}>
                  <Swords size={17} /> Find a match <ArrowRight size={16} />
                </button>
              </div>
              <div className="hero-panel">
                <div className="hero-copy">
                  <div className="hero-kicker">
                    <span className="pulse" /> THE ARENA IS OPEN
                  </div>
                  <h2>
                    Think fast.
                    <br />
                    <em>Code faster.</em>
                  </h2>
                  <p>One problem. One opponent. Fifteen minutes to prove it.</p>
                  <button className="hero-button" onClick={startQueue}>
                    Enter the arena <ArrowUpRight size={16} />
                  </button>
                  <div className="hero-foot">
                    <span>
                      <Users size={14} /> 128 players online
                    </span>
                    <span>
                      <ShieldCheck size={14} /> Fair-play enabled
                    </span>
                  </div>
                </div>
                <div className="hero-visual">
                  <div className="orbit orbit-one" />
                  <div className="orbit orbit-two" />
                  <div className="versus-card">
                    <div className="versus-player">
                      <div className="avatar large">YO</div>
                      <b>YOU</b>
                      <small>1,540 ELO</small>
                    </div>
                    <div className="versus-mid">
                      <span>VS</span>
                      <i />
                    </div>
                    <div className="versus-player">
                      <div className="avatar large opponent">AS</div>
                      <b>OPPONENT</b>
                      <small>1,562 ELO</small>
                    </div>
                  </div>
                  <div className="floating-tag tag-top">
                    <Zap size={14} /> LIVE MATCH
                  </div>
                  <div className="floating-tag tag-bottom">
                    <Code2 size={14} /> JavaScript · Python · C++
                  </div>
                </div>
              </div>
              <div className="section-title">
                <div>
                  <h3>Your performance</h3>
                  <p>A snapshot of your competitive progress.</p>
                </div>
                <span className="period">
                  LAST 30 DAYS <ChevronDown size={14} />
                </span>
              </div>
              <div className="stats-grid">
                <Stat
                  icon={Gauge}
                  label="Current rating"
                  value={rating.toLocaleString()}
                  change="+24 this week"
                  positive
                />
                <Stat
                  icon={Trophy}
                  label="Matches won"
                  value={wins}
                  change="+3 this week"
                  positive
                />
                <Stat
                  icon={Braces}
                  label="Problems solved"
                  value={solved + 28}
                  change="Keep the streak"
                  positive
                />
                <Stat
                  icon={Activity}
                  label="Win rate"
                  value="68%"
                  change="+5.2% this month"
                  positive
                />
              </div>
              <div className="lower-grid">
                <section className="panel activity-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Recent matches</h3>
                      <p>Your latest battles in the arena.</p>
                    </div>
                    <button
                      className="text-button"
                      onClick={() => go("Match History")}
                    >
                      View all <ArrowRight size={14} />
                    </button>
                  </div>
                  <div className="match-list">
                    {history.slice(0, 3).map((m, i) => (
                      <div className="match-row" key={m.id}>
                        <div
                          className={`result-icon ${m.result === "Win" ? "won" : "lost"}`}
                        >
                          {m.result === "Win" ? (
                            <Check size={15} />
                          ) : (
                            <X size={15} />
                          )}
                        </div>
                        <div className="match-main">
                          <strong>{m.problem}</strong>
                          <small>
                            vs {m.opponent} · {m.date}
                          </small>
                        </div>
                        <span
                          className={`result-label ${m.result === "Win" ? "green" : "red"}`}
                        >
                          {m.result}
                        </span>
                        <b
                          className={m.rating.startsWith("+") ? "green" : "red"}
                        >
                          {m.rating}
                        </b>
                      </div>
                    ))}
                  </div>
                </section>
                <section className="panel leaderboard-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Top competitors</h3>
                      <p>Season 04 · Global ranking</p>
                    </div>
                    <button
                      className="text-button"
                      onClick={() => go("Leaderboard")}
                    >
                      Full board <ArrowRight size={14} />
                    </button>
                  </div>
                  {initialPlayers.slice(0, 4).map((p) => (
                    <div className="rank-row" key={p.rank}>
                      <span
                        className={`rank-number ${p.rank === 1 ? "gold" : ""}`}
                      >
                        {String(p.rank).padStart(2, "0")}
                      </span>
                      <div className="avatar small-avatar">{p.initials}</div>
                      <div className="rank-person">
                        <strong>{p.name}</strong>
                        <small>{p.handle}</small>
                      </div>
                      <b>{p.rating.toLocaleString()}</b>
                    </div>
                  ))}
                </section>
              </div>
            </>
          )}
          {page === "Battle Arena" && (
            <BattlePage
              battle={battle}
              queue={queue}
              startQueue={startQueue}
              seconds={seconds}
              fmt={fmt}
              activeProblem={activeProblem}
              setActiveProblem={setActiveProblem}
              code={code}
              setCode={setCode}
              language={language}
              setLanguage={setLanguage}
              output={output}
              runCode={runCode}
              submitCode={submitCode}
              go={go}
            />
          )}
          {page === "Problems" && (
            <>
              <div className="page-heading">
                <div>
                  <div className="eyebrow">PRACTICE LIBRARY</div>
                  <h1>Problem set</h1>
                  <p>Sharpen your edge before you step into the arena.</p>
                </div>
                <div className="solved-chip">
                  <Check size={15} /> {solved + 28} solved
                </div>
              </div>
              <div className="filter-bar">
                <div className="search-box">
                  <Search size={17} />
                  <input
                    placeholder="Search problems or topics…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
                <span className="filter-count">{filtered.length} problems</span>
              </div>
              <div className="problem-table">
                {filtered.map((p) => (
                  <div className="problem-row" key={p.id}>
                    <div className="problem-id">{p.id}</div>
                    <div className="problem-name">
                      <strong>{p.title}</strong>
                      <small>{p.topic}</small>
                    </div>
                    <span
                      className={`difficulty ${p.difficulty.toLowerCase()}`}
                    >
                      {p.difficulty}
                    </span>
                    <span className="problem-solves">{p.solves} solves</span>
                    <b className="points">{p.points} pts</b>
                    <button
                      className="outline-button"
                      onClick={() => {
                        setActiveProblem(p);
                        setPage("Battle Arena");
                        setBattle("practice");
                        setCode(starter);
                      }}
                    >
                      Solve <ArrowRight size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
          {page === "Leaderboard" && (
            <>
              <div className="page-heading">
                <div>
                  <div className="eyebrow">SEASON 04 · GLOBAL</div>
                  <h1>Leaderboard</h1>
                  <p>The people setting the pace this season.</p>
                </div>
                <div className="solved-chip">
                  <Crown size={15} /> Your rank · #5
                </div>
              </div>
              <div className="podium">
                {initialPlayers.slice(0, 3).map((p, i) => (
                  <div className={`podium-person p${i + 1}`} key={p.rank}>
                    <div className={`podium-avatar a${i + 1}`}>
                      {p.initials}
                    </div>
                    <strong>{p.name}</strong>
                    <small>{p.rating.toLocaleString()} ELO</small>
                    <div className="podium-block">
                      <b>{p.rank}</b>
                      <span>
                        {p.rank === 1
                          ? "CHAMPION"
                          : p.rank === 2
                            ? "RUNNER UP"
                            : "THIRD PLACE"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              <section className="panel board-panel">
                <div className="board-head">
                  <span>RANK / PLAYER</span>
                  <span>WINS</span>
                  <span>RATING</span>
                  <span>CHANGE</span>
                </div>
                {initialPlayers.map((p) => (
                  <div
                    className={`board-row ${p.name === "You" ? "you-row" : ""}`}
                    key={p.rank}
                  >
                    <div className="board-user">
                      <b>{String(p.rank).padStart(2, "0")}</b>
                      <div className="avatar small-avatar">{p.initials}</div>
                      <div>
                        <strong>{p.name}</strong>
                        <small>{p.handle}</small>
                      </div>
                    </div>
                    <span>{p.wins}</span>
                    <b>{p.rating.toLocaleString()}</b>
                    <span
                      className={p.change.startsWith("+") ? "green" : "red"}
                    >
                      {p.change}
                    </span>
                  </div>
                ))}
              </section>
            </>
          )}
          {page === "Match History" && (
            <>
              <div className="page-heading">
                <div>
                  <div className="eyebrow">YOUR TRACK RECORD</div>
                  <h1>Match history</h1>
                  <p>Every battle is a lesson. Every win is progress.</p>
                </div>
                <div className="solved-chip">
                  <History size={15} /> {history.length} matches
                </div>
              </div>
              <section className="panel history-panel">
                <div className="board-head history-head">
                  <span>MATCH / PROBLEM</span>
                  <span>DATE</span>
                  <span>RESULT</span>
                  <span>RATING</span>
                </div>
                {history.map((m) => (
                  <div className="history-row" key={m.id}>
                    <div className="history-problem">
                      <div
                        className={`result-icon ${m.result === "Win" ? "won" : "lost"}`}
                      >
                        {m.result === "Win" ? (
                          <Check size={15} />
                        ) : (
                          <X size={15} />
                        )}
                      </div>
                      <div>
                        <strong>{m.problem}</strong>
                        <small>
                          {m.id} · vs {m.opponent}
                        </small>
                      </div>
                    </div>
                    <span>{m.date}</span>
                    <span
                      className={`result-label ${m.result === "Win" ? "green" : "red"}`}
                    >
                      {m.result}
                    </span>
                    <b className={m.rating.startsWith("+") ? "green" : "red"}>
                      {m.rating}
                    </b>
                  </div>
                ))}
              </section>
            </>
          )}
        </div>
        <footer className="footer">
          <span>© 2026 CodeVersus</span>
          <span>Built for the next generation of problem solvers.</span>
          <span className="demo-label">
            <i /> LOCAL DEMO MODE
          </span>
        </footer>
      </main>
      {notice && (
        <div className="toast">
          <span className="toast-dot" />
          {notice}
          <button onClick={() => setNotice("")}>
            <X size={14} />
          </button>
        </div>
      )}
      {showProfile && (
        <div className="modal-backdrop" onClick={() => setShowProfile(false)}>
          <div className="profile-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <div>
                <div className="eyebrow">PLAYER SETTINGS</div>
                <h3>Your profile</h3>
              </div>
              <button
                className="icon-button"
                onClick={() => setShowProfile(false)}
              >
                <X size={18} />
              </button>
            </div>
            <label>Display name</label>
            <input
              className="profile-input"
              value={profileName}
              onChange={(e) => setProfileName(e.target.value)}
              maxLength={24}
            />
            <p className="modal-note">
              Your name is shown on your local demo profile.
            </p>
            <button
              className="primary-button full"
              onClick={() => {
                setShowProfile(false);
                setNotice("Profile updated.");
              }}
            >
              Save changes <Check size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
function Stat({ icon: Icon, label, value, change, positive }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{label}</span>
        <div className="stat-icon">
          <Icon size={17} />
        </div>
      </div>
      <div className="stat-value">{value}</div>
      <div className={`stat-change ${positive ? "green" : ""}`}>
        <ArrowUpRight size={14} />
        {change}
      </div>
    </div>
  );
}
function BattlePage({
  battle,
  queue,
  startQueue,
  seconds,
  fmt,
  activeProblem,
  setActiveProblem,
  code,
  setCode,
  language,
  setLanguage,
  output,
  runCode,
  submitCode,
  go,
}) {
  const [tab, setTab] = useState("Description");
  return (
    <>
      <div className="page-heading battle-heading">
        <div>
          <div className="eyebrow">COMPETITIVE MODE</div>
          <h1>Battle arena</h1>
          <p>One problem. Two players. May the best logic win.</p>
        </div>
        {battle === "active" ? (
          <div className="timer-box">
            <Clock3 size={17} />
            <span>{fmt(seconds)}</span>
            <small>REMAINING</small>
          </div>
        ) : (
          <button className="primary-button" onClick={startQueue}>
            <Swords size={17} /> Find opponent
          </button>
        )}
      </div>
      {battle === "idle" && !queue && (
        <div className="empty-arena">
          <div className="empty-symbol">
            <Swords size={30} />
          </div>
          <div className="eyebrow">READY WHEN YOU ARE</div>
          <h2>Your next rival is out there.</h2>
          <p>
            Queue up for a 15-minute coding duel. You'll get the same problem as
            your opponent and compete for the fastest accepted solution.
          </p>
          <button className="primary-button" onClick={startQueue}>
            <Zap size={17} /> Find a match <ArrowRight size={16} />
          </button>
          <div className="arena-facts">
            <span>
              <Users size={15} /> 128 online
            </span>
            <span>
              <Clock3 size={15} /> 15 minute rounds
            </span>
            <span>
              <ShieldCheck size={15} /> Equal conditions
            </span>
          </div>
        </div>
      )}
      {queue && (
        <div className="queue-card">
          <div className="queue-spinner" />
          <div className="eyebrow">MATCHMAKING</div>
          <h2>Finding your opponent</h2>
          <p>Matching you with a player around your rating…</p>
          <div className="queue-progress">
            <span />
          </div>
          <small>Searching in the 1,400–1,700 ELO range</small>
        </div>
      )}
      {(battle === "active" ||
        battle === "practice" ||
        battle === "finished") && (
        <>
          <div className="battle-strip">
            <div className="fighter">
              <div className="avatar">YO</div>
              <div>
                <strong>You</strong>
                <small>1,540 ELO · Blue side</small>
              </div>
            </div>
            <div className="battle-vs">
              VS{" "}
              <span className="live-pill">
                {battle === "active"
                  ? "LIVE"
                  : battle === "finished"
                    ? "FINISHED"
                    : "PRACTICE"}
              </span>
            </div>
            <div className="fighter opponent-fighter">
              <div>
                <strong>Aarav Sharma</strong>
                <small>1,562 ELO · Red side</small>
              </div>
              <div className="avatar opponent">AS</div>
            </div>
          </div>
          {battle === "finished" && (
            <div className="finish-banner">
              <div>
                <Trophy size={19} />
                <strong>Battle complete</strong>
                <span>Demo result recorded. Review your solution below.</span>
              </div>
              <button className="outline-button" onClick={startQueue}>
                Play again <ArrowRight size={14} />
              </button>
            </div>
          )}
          <div className="arena-grid">
            <section className="problem-pane">
              <div className="pane-tabs">
                <button
                  className={tab === "Description" ? "active" : ""}
                  onClick={() => setTab("Description")}
                >
                  Description
                </button>
                <button
                  className={tab === "Submissions" ? "active" : ""}
                  onClick={() => setTab("Submissions")}
                >
                  Submissions
                </button>
              </div>
              {tab === "Description" ? (
                <div className="problem-content">
                  <div className="problem-meta">
                    <span className="difficulty easy">
                      {activeProblem.difficulty}
                    </span>
                    <span>{activeProblem.id}</span>
                    <span>{activeProblem.points} points</span>
                  </div>
                  <h2>{activeProblem.title}</h2>
                  <p>{activeProblem.description}</p>
                  <h4>Examples</h4>
                  {activeProblem.examples.map((e, i) => (
                    <div className="example" key={i}>
                      <b>Example {i + 1}</b>
                      <pre>
                        Input: {e[0]}
                        <br />
                        Output: {e[1]}
                      </pre>
                    </div>
                  ))}
                  <div className="constraints">
                    <h4>Constraints</h4>
                    <ul>
                      <li>2 ≤ nums.length ≤ 10⁴</li>
                      <li>Values fit within a 32-bit signed integer.</li>
                      <li>Exactly one valid answer exists.</li>
                    </ul>
                  </div>
                </div>
              ) : (
                <div className="empty-submissions">
                  <Code2 size={22} />
                  <p>Your submissions will appear here.</p>
                </div>
              )}
            </section>
            <section className="editor-pane">
              <div className="editor-toolbar">
                <div className="editor-title">
                  <span className="editor-dot" />{" "}
                  <strong>
                    solution.
                    {language === "python"
                      ? "py"
                      : language === "cpp"
                        ? "cpp"
                        : "js"}
                  </strong>
                </div>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                >
                  <option value="javascript">JavaScript</option>
                  <option value="python">Python</option>
                  <option value="cpp">C++</option>
                </select>
                <button
                  className="icon-button"
                  title="Reset code"
                  onClick={() => setCode(starter)}
                >
                  <History size={16} />
                </button>
              </div>
              <div className="monaco-wrap">
                <Editor
                  height="100%"
                  language={language}
                  theme="vs-dark"
                  value={code}
                  onChange={(v) => setCode(v || "")}
                  options={{
                    fontSize: 14,
                    fontFamily: "JetBrains Mono, monospace",
                    minimap: { enabled: false },
                    scrollBeyondLastLine: false,
                    automaticLayout: true,
                    padding: { top: 18 },
                    lineNumbers: "on",
                    renderLineHighlight: "line",
                    roundedSelection: false,
                    wordWrap: "on",
                    tabSize: 2,
                  }}
                />
              </div>
              <div className="output-panel">
                <div className="output-head">
                  <span>CONSOLE OUTPUT</span>
                  <button onClick={() => {}}>CLEAR</button>
                </div>
                <pre>{output}</pre>
              </div>
              <div className="editor-actions">
                <span className="autosave">
                  <span /> Draft saved locally
                </span>
                <div>
                  <button className="run-button" onClick={runCode}>
                    <Play size={14} /> Run
                  </button>
                  <button
                    className="submit-button"
                    onClick={submitCode}
                    disabled={battle === "finished"}
                  >
                    Submit solution <ArrowUpRight size={15} />
                  </button>
                </div>
              </div>
            </section>
          </div>
          <div className="judge-disclaimer">
            <CircleHelp size={14} /> Demo execution only. Connect the FastAPI +
            Judge0 service to compile code and validate hidden test cases.
          </div>
        </>
      )}
    </>
  );
}

export default App;
