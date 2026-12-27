import React, { useEffect, useRef, useState } from "react";
import Editor from "@monaco-editor/react";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Bell,
  BookOpen,
  Braces,
  Check,
  Clock3,
  Code2,
  Flame,
  Gauge,
  History,
  Home,
  Menu,
  Play,
  Search,
  Settings,
  ShieldCheck,
  Swords,
  Trophy,
  Users,
  X,
  Zap,
  RotateCcw,
} from "lucide-react";

/* ==========================================
   CODEVERSUS — FRONTEND SIMULATION
========================================== */

const MATCH_TIME = 15 * 60;

const problems = [
  {
    id: "CV-104",
    title: "Pair Sum",
    topic: "Arrays · Hash Map",
    difficulty: "Easy",
    points: 100,
    description:
      "Given an array of integers nums and an integer target, return the indices of the two numbers such that they add up to target. You may assume that each input has exactly one solution, and you may not use the same element twice.",
    examples: [
      ["nums = [2, 7, 11, 15], target = 9", "[0, 1]"],
      ["nums = [3, 2, 4], target = 6", "[1, 2]"],
    ],
    constraints: [
      "2 <= nums.length <= 10^4",
      "-10^9 <= nums[i] <= 10^9",
      "Exactly one valid answer exists.",
    ],
    starter: {
      javascript:
        "function twoSum(nums, target) {\n  // Write your solution here\n}",
      python:
        "def two_sum(nums, target):\n    # Write your solution here\n    pass",
      cpp: "#include <bits/stdc++.h>\nusing namespace std;\n\nvector<int> twoSum(vector<int>& nums, int target) {\n    // Write your solution here\n}",
    },
  },
  {
    id: "CV-208",
    title: "Longest Substring",
    topic: "Strings · Sliding Window",
    difficulty: "Medium",
    points: 200,
    description:
      "Given a string s, find the length of the longest substring without repeating characters. Return the maximum possible length.",
    examples: [
      ['s = "abcabcbb"', "3"],
      ['s = "bbbbb"', "1"],
    ],
    constraints: [
      "0 <= s.length <= 5 * 10^4",
      "The string contains English letters, digits, symbols and spaces.",
    ],
    starter: {
      javascript:
        "function lengthOfLongestSubstring(s) {\n  // Write your solution here\n}",
      python:
        "def length_of_longest_substring(s):\n    # Write your solution here\n    pass",
      cpp: "#include <bits/stdc++.h>\nusing namespace std;\n\nint lengthOfLongestSubstring(string s) {\n    // Write your solution here\n}",
    },
  },
  {
    id: "CV-312",
    title: "Minimum Path Cost",
    topic: "Dynamic Programming",
    difficulty: "Hard",
    points: 350,
    description:
      "Given a weighted grid, find the minimum cost path from the top-left cell to the bottom-right cell. You may only move right or down.",
    examples: [["grid = [[1,3,1],[1,5,1],[4,2,1]]", "7"]],
    constraints: [
      "1 <= rows, columns <= 200",
      "0 <= grid[i][j] <= 10^4",
      "Only right and down movements are permitted.",
    ],
    starter: {
      javascript:
        "function minPathCost(grid) {\n  // Write your solution here\n}",
      python:
        "def min_path_cost(grid):\n    # Write your solution here\n    pass",
      cpp: "#include <bits/stdc++.h>\nusing namespace std;\n\nint minPathCost(vector<vector<int>>& grid) {\n    // Write your solution here\n}",
    },
  },
];

const initialLeaderboard = [
  {
    name: "Player Alpha",
    handle: "@alpha",
    rating: 1842,
    wins: 42,
    initials: "PA",
  },
  {
    name: "Player Beta",
    handle: "@beta",
    rating: 1796,
    wins: 38,
    initials: "PB",
  },
  {
    name: "Player Gamma",
    handle: "@gamma",
    rating: 1734,
    wins: 35,
    initials: "PG",
  },
  {
    name: "Player Delta",
    handle: "@delta",
    rating: 1698,
    wins: 31,
    initials: "PD",
  },
];

const starter = (problem, language) => problem.starter[language] || "";

function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function App() {
  const [page, setPage] = useState("Overview");
  const [profile, setProfile] = useState(load("cv-profile", "Your Player"));

  const [rating, setRating] = useState(load("cv-rating", 1500));
  const [wins, setWins] = useState(load("cv-wins", 0));
  const [solved, setSolved] = useState(load("cv-solved", 0));
  const [history, setHistory] = useState(load("cv-history", []));

  const [battle, setBattle] = useState("idle");
  const [problem, setProblem] = useState(problems[0]);
  const [language, setLanguage] = useState("javascript");
  const [code, setCode] = useState(starter(problems[0], "javascript"));

  const [seconds, setSeconds] = useState(MATCH_TIME);
  const [playerScore, setPlayerScore] = useState(0);
  const [opponentScore, setOpponentScore] = useState(0);

  const [opponent, setOpponent] = useState(null);
  const [opponentStatus, setOpponentStatus] = useState("Waiting");
  const [playerStatus, setPlayerStatus] = useState("Not submitted");

  const [output, setOutput] = useState(
    "Your execution output will appear here.",
  );
  const [submissions, setSubmissions] = useState([]);
  const [result, setResult] = useState(null);

  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("Description");
  const [showSettings, setShowSettings] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);

  const [leaderboard, setLeaderboard] = useState(initialLeaderboard);

  const opponentTimer = useRef(null);
  const noticeTimer = useRef(null);
  const finishRef = useRef(false);

  const activeRef = useRef(false);
  const opponentPointsRef = useRef(0);
  const playerPointsRef = useRef(0);

  /* ==========================================
     PERSISTENCE
  ========================================== */

  useEffect(() => {
    localStorage.setItem("cv-profile", JSON.stringify(profile));
    localStorage.setItem("cv-rating", JSON.stringify(rating));
    localStorage.setItem("cv-wins", JSON.stringify(wins));
    localStorage.setItem("cv-solved", JSON.stringify(solved));
    localStorage.setItem("cv-history", JSON.stringify(history));
  }, [profile, rating, wins, solved, history]);

  const notify = (message) => {
    setNotice(message);
    clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => setNotice(""), 3500);
  };

  const formatTime = (value) => {
    const safe = Math.max(0, value);
    return `${String(Math.floor(safe / 60)).padStart(2, "0")}:${String(safe % 60).padStart(2, "0")}`;
  };

  /* ==========================================
     MATCH FINISH
  ========================================== */

  const finishMatch = () => {
    if (finishRef.current) return;

    finishRef.current = true;
    activeRef.current = false;

    clearInterval(opponentTimer.current);

    const p = playerPointsRef.current;
    const o = opponentPointsRef.current;

    const matchResult = p > o ? "WIN" : p === o ? "DRAW" : "LOSS";

    setResult(matchResult);
    setBattle("finished");
    setPlayerStatus("Finished");
    setOpponentStatus("Finished");

    if (matchResult === "WIN") {
      setWins((v) => v + 1);
      setRating((v) => v + 20);
    } else if (matchResult === "DRAW") {
      setRating((v) => v + 5);
    } else {
      setRating((v) => Math.max(0, v - 10));
    }

    const record = {
      id: `CV-${Date.now()}`,
      problem: problem.title,
      opponent: opponent?.name || "Opponent",
      result:
        matchResult === "WIN"
          ? "Win"
          : matchResult === "DRAW"
            ? "Draw"
            : "Loss",
      rating:
        matchResult === "WIN" ? "+20" : matchResult === "DRAW" ? "+5" : "-10",
      date: new Date().toLocaleString(),
    };

    setHistory((prev) => [record, ...prev]);

    if (p > 0) setSolved((v) => v + 1);

    setLeaderboard((prev) => {
      const updated = [...prev];
      updated[0] = {
        ...updated[0],
        rating: updated[0].rating + (matchResult === "LOSS" ? 10 : 0),
      };
      return updated;
    });

    notify(
      matchResult === "WIN"
        ? "Victory! You won the battle."
        : matchResult === "DRAW"
          ? "The match ended in a draw."
          : "Match completed. Better luck next time.",
    );
  };

  /* ==========================================
     OPPONENT SIMULATION
  ========================================== */

  const startOpponent = () => {
    const opponentNames = [
      { name: "Alex Morgan", initials: "AM", rating: 1542 },
      { name: "Jordan Lee", initials: "JL", rating: 1610 },
      { name: "Sam Carter", initials: "SC", rating: 1488 },
      { name: "Taylor Reed", initials: "TR", rating: 1576 },
    ];

    const selected =
      opponentNames[Math.floor(Math.random() * opponentNames.length)];

    setOpponent(selected);
    setOpponentStatus("Reading problem");

    // Opponent activity is simulated at varying intervals.
    const actions = [
      { delay: 12000, points: 20, status: "Writing code" },
      { delay: 28000, points: 25, status: "Running tests" },
      { delay: 48000, points: 35, status: "Submitting solution" },
      { delay: 75000, points: 20, status: "Improving solution" },
    ];

    let index = 0;

    const scheduleNext = () => {
      if (!activeRef.current || index >= actions.length) return;

      const action = actions[index];

      opponentTimer.current = setTimeout(() => {
        if (!activeRef.current) return;

        setOpponentStatus(action.status);

        const earned = action.points;
        opponentPointsRef.current += earned;
        setOpponentScore(opponentPointsRef.current);

        setSubmissions((prev) => [
          {
            id: `OP-${Date.now()}`,
            player: "opponent",
            language: "Python",
            status: "ACCEPTED",
            points_awarded: earned,
          },
          ...prev,
        ]);

        setOpponentStatus("Working");

        index++;
        scheduleNext();
      }, action.delay);
    };

    scheduleNext();
  };

  /* ==========================================
     MATCHMAKING
  ========================================== */

  const startMatch = () => {
    if (battle === "active" || battle === "queue") return;

    clearTimeout(opponentTimer.current);

    finishRef.current = false;
    activeRef.current = false;

    playerPointsRef.current = 0;
    opponentPointsRef.current = 0;

    setPlayerScore(0);
    setOpponentScore(0);
    setSeconds(MATCH_TIME);

    setOpponent(null);
    setOpponentStatus("Waiting");
    setPlayerStatus("Not submitted");

    setSubmissions([]);
    setResult(null);
    setOutput("Waiting for opponent...");

    setBattle("queue");
    setPage("Battle Arena");

    // Simulated matchmaking delay.
    setTimeout(() => {
      if (finishRef.current) return;

      const randomProblem =
        problems[Math.floor(Math.random() * problems.length)];

      setProblem(randomProblem);
      setLanguage("javascript");
      setCode(starter(randomProblem, "javascript"));

      setBattle("active");
      activeRef.current = true;

      notify("Opponent found! Your battle has started.");

      startOpponent();
    }, 2200);
  };

  const cancelMatch = () => {
    clearTimeout(opponentTimer.current);
    activeRef.current = false;
    finishRef.current = true;
    setBattle("idle");
    setOpponent(null);
    notify("Matchmaking cancelled.");
  };

  /* ==========================================
     MATCH TIMER
  ========================================== */

  useEffect(() => {
    if (battle !== "active") return;

    const timer = setInterval(() => {
      setSeconds((current) => {
        if (current <= 1) {
          clearInterval(timer);
          setTimeout(finishMatch, 0);
          return 0;
        }
        return current - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [battle]);

  /* ==========================================
     FRONTEND DEMO JUDGE
  ========================================== */

  const evaluateCode = (source) => {
    const cleaned = source
      .replace(/\/\/.*$/gm, "")
      .replace(/#.*$/gm, "")
      .trim();

    if (!cleaned || cleaned.length < 30) {
      return {
        passed: 0,
        total: 5,
        status: "EMPTY",
        message: "No complete solution detected.",
      };
    }

    const containsFunction =
      /function\s+\w+|def\s+\w+|vector\s*<|int\s+\w+\s*\(/.test(cleaned);

    const hasImplementation =
      cleaned.split("\n").length >= 3 &&
      !/Write your solution here/.test(cleaned) &&
      !/pass\s*$/.test(cleaned);

    const hasReturn = /\breturn\b/.test(cleaned);
    const hasLogic = /if|for|while|map|set|dict|hash|push|append/.test(cleaned);

    let passed = 0;

    if (containsFunction) passed += 1;
    if (hasImplementation) passed += 1;
    if (hasReturn) passed += 1;
    if (hasLogic) passed += 1;
    if (cleaned.length > 100) passed += 1;

    return {
      passed,
      total: 5,
      status: passed >= 4 ? "ACCEPTED" : "PARTIAL",
      message:
        passed >= 4
          ? "Demo evaluation completed."
          : "Some demo checks were not satisfied.",
    };
  };

  const runCode = () => {
    if (battle !== "active") {
      notify("Start a match first.");
      return;
    }

    setOutput("Running demo test checks...\n");

    setTimeout(() => {
      if (!activeRef.current) return;

      const evaluation = evaluateCode(code);

      setOutput(
        `DEMO TEST RESULTS\n\n` +
          `Passed: ${evaluation.passed}/${evaluation.total}\n` +
          `Failed: ${evaluation.total - evaluation.passed}/${evaluation.total}\n\n` +
          `${evaluation.message}\n\n` +
          `Note: This is a frontend simulation, not actual code execution.`,
      );
    }, 700);
  };

  const submitCode = () => {
    if (battle !== "active") {
      notify("No active match.");
      return;
    }

    if (playerStatus === "Evaluating...") {
      notify("Your submission is already being evaluated.");
      return;
    }

    setPlayerStatus("Evaluating...");
    setOutput("Evaluating your submission...");

    setTimeout(() => {
      if (!activeRef.current) return;

      const evaluation = evaluateCode(code);
      const earned = Math.round(
        (evaluation.passed / evaluation.total) * problem.points,
      );

      playerPointsRef.current += earned;

      setPlayerScore(playerPointsRef.current);

      setPlayerStatus(evaluation.status);

      setSubmissions((prev) => [
        {
          id: `SUB-${Date.now()}`,
          player: "you",
          language,
          status: evaluation.status,
          points_awarded: earned,
        },
        ...prev,
      ]);

      setOutput(
        `SUBMISSION EVALUATION\n\n` +
          `Status: ${evaluation.status}\n` +
          `Passed checks: ${evaluation.passed}/${evaluation.total}\n` +
          `Points earned: ${earned}\n\n` +
          `This is a simulated frontend evaluation.`,
      );

      notify(`Submission evaluated. ${earned} points awarded.`);
    }, 1000);
  };

  const resetCode = () => {
    setCode(starter(problem, language));
    setOutput("Editor reset to starter template.");
  };

  /* ==========================================
     CLEANUP
  ========================================== */

  useEffect(() => {
    return () => {
      clearTimeout(opponentTimer.current);
      clearTimeout(noticeTimer.current);
    };
  }, []);

  /* ==========================================
     NAVIGATION
  ========================================== */

  const nav = [
    ["Overview", Home],
    ["Battle Arena", Swords],
    ["Problems", BookOpen],
    ["Leaderboard", Trophy],
    ["Match History", History],
  ];

  const filteredProblems = problems.filter((p) =>
    `${p.title} ${p.topic} ${p.difficulty}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  return (
    <div className="app-shell">
      {/* SIDEBAR */}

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
          {nav.map(([name, Icon]) => (
            <button
              key={name}
              className={`nav-item ${page === name ? "selected" : ""}`}
              onClick={() => {
                setPage(name);
                setMobileNav(false);
              }}
            >
              <Icon size={18} />
              <span>{name}</span>
              {name === "Battle Arena" && battle === "active" && (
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
            <small>{rating.toLocaleString()} ELO</small>
          </div>

          <button className="nav-item" onClick={() => setShowSettings(true)}>
            <Settings size={18} />
            <span>Settings</span>
          </button>

          <div className="user-mini">
            <div className="avatar">YO</div>
            <div className="user-meta">
              <strong>{profile}</strong>
              <small>Player profile</small>
            </div>
            <button onClick={() => setShowSettings(true)}>
              <Settings size={16} />
            </button>
          </div>
        </div>
      </aside>

      {mobileNav && (
        <div className="scrim" onClick={() => setMobileNav(false)} />
      )}

      {/* MAIN */}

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
              <span />
              {battle === "active"
                ? "Match in progress"
                : "Systems operational"}
            </div>
            <button
              className="icon-button"
              onClick={() => notify("No new notifications.")}
            >
              <Bell size={18} />
            </button>
            <button
              className="top-avatar"
              onClick={() => setShowSettings(true)}
            >
              YO
            </button>
          </div>
        </header>

        <div className="content">
          {/* OVERVIEW */}

          {page === "Overview" && (
            <>
              <div className="page-heading">
                <div>
                  <div className="eyebrow">COMPETITIVE CODING WORKSPACE</div>
                  <h1>Good evening, {profile.split(" ")[0]}.</h1>
                  <p>Ready to put your problem-solving skills to the test?</p>
                </div>

                <button className="primary-button" onClick={startMatch}>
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

                  <button className="hero-button" onClick={startMatch}>
                    Enter the arena <ArrowUpRight size={16} />
                  </button>

                  <div className="hero-foot">
                    <span>
                      <Users size={14} /> 1v1 competition
                    </span>
                    <span>
                      <ShieldCheck size={14} /> Equal conditions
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
                      <small>{rating.toLocaleString()} ELO</small>
                    </div>

                    <div className="versus-mid">
                      <span>VS</span>
                      <i />
                    </div>

                    <div className="versus-player">
                      <div className="avatar large opponent">?</div>
                      <b>OPPONENT</b>
                      <small>Awaiting match</small>
                    </div>
                  </div>

                  <div className="floating-tag tag-top">
                    <Zap size={14} /> 1V1 BATTLE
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
                <span className="period">ALL TIME</span>
              </div>

              <div className="stats-grid">
                <Stat
                  icon={Gauge}
                  label="Current rating"
                  value={rating.toLocaleString()}
                  change="Competitive rating"
                />
                <Stat
                  icon={Trophy}
                  label="Matches won"
                  value={wins}
                  change="Completed wins"
                />
                <Stat
                  icon={Braces}
                  label="Problems solved"
                  value={solved}
                  change="Submitted challenges"
                />
                <Stat
                  icon={Activity}
                  label="Win rate"
                  value={`${history.length ? Math.round((wins / history.length) * 100) : 0}%`}
                  change="Based on completed matches"
                />
              </div>

              <div className="lower-grid">
                <section className="panel activity-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Recent matches</h3>
                      <p>Your latest battles.</p>
                    </div>
                    <button
                      className="text-button"
                      onClick={() => setPage("Match History")}
                    >
                      View all <ArrowRight size={14} />
                    </button>
                  </div>

                  {history.length === 0 ? (
                    <div className="empty-submissions">
                      <History size={22} />
                      <p>No completed matches yet.</p>
                    </div>
                  ) : (
                    history.slice(0, 4).map((item) => (
                      <div className="match-row" key={item.id}>
                        <div
                          className={`result-icon ${item.result === "Win" ? "won" : "lost"}`}
                        >
                          {item.result === "Win" ? (
                            <Check size={15} />
                          ) : (
                            <X size={15} />
                          )}
                        </div>
                        <div className="match-main">
                          <strong>{item.problem}</strong>
                          <small>
                            vs {item.opponent} · {item.date}
                          </small>
                        </div>
                        <span
                          className={`result-label ${item.result === "Win" ? "green" : "red"}`}
                        >
                          {item.result}
                        </span>
                        <b>{item.rating}</b>
                      </div>
                    ))
                  )}
                </section>

                <section className="panel leaderboard-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Top competitors</h3>
                      <p>Sample leaderboard.</p>
                    </div>
                    <button
                      className="text-button"
                      onClick={() => setPage("Leaderboard")}
                    >
                      Full board <ArrowRight size={14} />
                    </button>
                  </div>

                  {leaderboard.map((item, index) => (
                    <div className="rank-row" key={item.name}>
                      <span className="rank-number">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <div className="avatar small-avatar">{item.initials}</div>
                      <div className="rank-person">
                        <strong>{item.name}</strong>
                        <small>{item.handle}</small>
                      </div>
                      <b>{item.rating.toLocaleString()}</b>
                    </div>
                  ))}
                </section>
              </div>
            </>
          )}

          {/* BATTLE ARENA */}

          {page === "Battle Arena" && (
            <>
              <div className="page-heading battle-heading">
                <div>
                  <div className="eyebrow">COMPETITIVE MODE</div>
                  <h1>Battle arena</h1>
                  <p>One problem. Two players. Equal conditions.</p>
                </div>

                {battle === "active" ? (
                  <div className={`timer-box ${seconds <= 60 ? "urgent" : ""}`}>
                    <Clock3 size={17} />
                    <span>{formatTime(seconds)}</span>
                    <small>REMAINING</small>
                  </div>
                ) : (
                  battle !== "queue" && (
                    <button className="primary-button" onClick={startMatch}>
                      <Swords size={17} /> Find opponent
                    </button>
                  )
                )}
              </div>

              {battle === "idle" && (
                <div className="empty-arena">
                  <div className="empty-symbol">
                    <Swords size={30} />
                  </div>
                  <div className="eyebrow">READY WHEN YOU ARE</div>
                  <h2>Your next rival is out there.</h2>
                  <p>
                    Enter a one-versus-one coding battle. Both players receive
                    the same problem and the same fifteen-minute deadline.
                  </p>
                  <button className="primary-button" onClick={startMatch}>
                    <Zap size={17} /> Find a match <ArrowRight size={16} />
                  </button>
                  <div className="arena-facts">
                    <span>
                      <Users size={15} /> Two players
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

              {battle === "queue" && (
                <div className="queue-card">
                  <div className="queue-spinner" />
                  <div className="eyebrow">MATCHMAKING</div>
                  <h2>Finding your opponent</h2>
                  <p>Pairing you with another competitor...</p>
                  <div className="queue-progress">
                    <span />
                  </div>
                  <small>Frontend matchmaking simulation</small>
                  <button className="outline-button" onClick={cancelMatch}>
                    Cancel matchmaking <X size={14} />
                  </button>
                </div>
              )}

              {(battle === "active" || battle === "finished") && (
                <>
                  <div className="panel match-scoreboard">
                    <div className="score-player">
                      <div className="avatar">YO</div>
                      <div>
                        <strong>You</strong>
                        <small>{playerStatus}</small>
                      </div>
                      <b>
                        {playerScore}
                        <small> PTS</small>
                      </b>
                    </div>

                    <div className="score-versus">VS</div>

                    <div className="score-player opponent-score">
                      <div className="avatar opponent">
                        {opponent?.initials || "OP"}
                      </div>
                      <div>
                        <strong>{opponent?.name || "Opponent"}</strong>
                        <small>{opponentStatus}</small>
                      </div>
                      <b>
                        {opponentScore}
                        <small> PTS</small>
                      </b>
                    </div>
                  </div>

                  {battle === "finished" && (
                    <div className="finish-banner">
                      <div>
                        <Trophy size={19} />
                        <strong>
                          {result === "WIN"
                            ? "You won the battle!"
                            : result === "DRAW"
                              ? "It's a draw!"
                              : "Battle completed"}
                        </strong>
                        <span>
                          Final score: {playerScore} — {opponentScore}
                        </span>
                      </div>
                      <button className="outline-button" onClick={startMatch}>
                        Find another match <ArrowRight size={14} />
                      </button>
                    </div>
                  )}

                  <div className="arena-grid">
                    {/* PROBLEM */}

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
                          Submissions ({submissions.length})
                        </button>
                      </div>

                      {tab === "Description" ? (
                        <div className="problem-content">
                          <div className="problem-meta">
                            <span
                              className={`difficulty ${problem.difficulty.toLowerCase()}`}
                            >
                              {problem.difficulty}
                            </span>
                            <span>{problem.id}</span>
                            <span>{problem.points} points</span>
                          </div>

                          <h2>{problem.title}</h2>
                          <p>{problem.description}</p>

                          <h4>Examples</h4>

                          {problem.examples.map((example, index) => (
                            <div className="example" key={index}>
                              <b>Example {index + 1}</b>
                              <pre>
                                Input: {example[0]}
                                {"\n"}Output: {example[1]}
                              </pre>
                            </div>
                          ))}

                          <div className="constraints">
                            <h4>Constraints</h4>
                            <ul>
                              {problem.constraints.map((item, index) => (
                                <li key={index}>{item}</li>
                              ))}
                            </ul>
                          </div>

                          <div className="cv-no-solution">
                            <ShieldCheck size={16} />
                            No solution or implementation hints provided. Solve
                            independently.
                          </div>
                        </div>
                      ) : (
                        <div className="submission-list">
                          {submissions.length === 0 ? (
                            <div className="empty-submissions">
                              <Code2 size={22} />
                              <p>No submissions yet.</p>
                            </div>
                          ) : (
                            submissions.map((item, index) => (
                              <div className="match-row" key={item.id}>
                                <div
                                  className={`result-icon ${item.status === "ACCEPTED" ? "won" : "lost"}`}
                                >
                                  {item.status === "ACCEPTED" ? (
                                    <Check size={15} />
                                  ) : (
                                    <X size={15} />
                                  )}
                                </div>
                                <div className="match-main">
                                  <strong>
                                    {item.player === "you"
                                      ? "Your submission"
                                      : "Opponent submission"}
                                  </strong>
                                  <small>
                                    {item.language} · {item.status}
                                  </small>
                                </div>
                                <b>{item.points_awarded} pts</b>
                              </div>
                            ))
                          )}
                        </div>
                      )}
                    </section>

                    {/* EDITOR */}

                    <section className="editor-pane">
                      <div className="editor-toolbar">
                        <div className="editor-title">
                          <span className="editor-dot" />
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
                          onChange={(e) => {
                            setLanguage(e.target.value);
                            setCode(starter(problem, e.target.value));
                          }}
                          disabled={battle === "finished"}
                        >
                          <option value="javascript">JavaScript</option>
                          <option value="python">Python</option>
                          <option value="cpp">C++</option>
                        </select>

                        <button
                          className="icon-button"
                          title="Reset code"
                          onClick={resetCode}
                        >
                          <RotateCcw size={15} />
                        </button>
                      </div>

                      <div className="monaco-wrap">
                        <Editor
                          height="100%"
                          theme="vs-dark"
                          language={language === "cpp" ? "cpp" : language}
                          value={code}
                          onChange={(value) => setCode(value || "")}
                          options={{
                            readOnly: battle === "finished",
                            fontSize: 14,
                            fontFamily: "JetBrains Mono, monospace",
                            minimap: { enabled: false },
                            scrollBeyondLastLine: false,
                            automaticLayout: true,
                            padding: { top: 18 },
                            lineNumbers: "on",
                            wordWrap: "on",
                            tabSize: 2,
                          }}
                        />
                      </div>

                      <div className="output-panel">
                        <div className="output-head">
                          <span>CONSOLE OUTPUT</span>
                          <button onClick={() => setOutput("")}>CLEAR</button>
                        </div>
                        <pre>{output}</pre>
                      </div>

                      <div className="editor-actions">
                        <span className="autosave">
                          <span /> Local editor
                        </span>
                        <div>
                          <button
                            className="run-button"
                            onClick={runCode}
                            disabled={battle !== "active"}
                          >
                            <Play size={14} /> Run
                          </button>
                          <button
                            className="submit-button"
                            onClick={submitCode}
                            disabled={
                              battle !== "active" ||
                              playerStatus === "Evaluating..."
                            }
                          >
                            Submit solution <ArrowUpRight size={15} />
                          </button>
                        </div>
                      </div>
                    </section>
                  </div>

                  <div className="judge-disclaimer">
                    <Activity size={14} />
                    Demo mode: opponent activity and evaluation are simulated
                    locally. No actual code execution takes place.
                  </div>
                </>
              )}
            </>
          )}

          {/* PROBLEMS */}

          {page === "Problems" && (
            <>
              <div className="page-heading">
                <div>
                  <div className="eyebrow">CHALLENGE LIBRARY</div>
                  <h1>Problem set</h1>
                  <p>Explore available coding challenges.</p>
                </div>
              </div>

              <div className="filter-bar">
                <div className="search-box">
                  <Search size={17} />
                  <input
                    placeholder="Search problems or topics..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
                <span className="filter-count">
                  {filteredProblems.length} problems
                </span>
              </div>

              <div className="problem-table">
                {filteredProblems.map((item) => (
                  <div className="problem-row" key={item.id}>
                    <div className="problem-id">{item.id}</div>
                    <div className="problem-name">
                      <strong>{item.title}</strong>
                      <small>{item.topic}</small>
                    </div>
                    <span
                      className={`difficulty ${item.difficulty.toLowerCase()}`}
                    >
                      {item.difficulty}
                    </span>
                    <b className="points">{item.points} pts</b>
                    <button
                      className="outline-button"
                      onClick={() => {
                        setProblem(item);
                        setCode(starter(item, language));
                        setPage("Battle Arena");
                        notify(
                          "Problem selected. Find a match to start competing.",
                        );
                      }}
                    >
                      Select <ArrowRight size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* LEADERBOARD */}

          {page === "Leaderboard" && (
            <>
              <div className="page-heading">
                <div>
                  <div className="eyebrow">GLOBAL RANKINGS</div>
                  <h1>Leaderboard</h1>
                  <p>Competitive player rankings.</p>
                </div>
              </div>

              <section className="panel board-panel">
                <div className="board-head">
                  <span>RANK / PLAYER</span>
                  <span>WINS</span>
                  <span>RATING</span>
                  <span>CHANGE</span>
                </div>

                {leaderboard.map((item, index) => (
                  <div className="board-row" key={item.name}>
                    <div className="board-user">
                      <b>{String(index + 1).padStart(2, "0")}</b>
                      <div className="avatar small-avatar">{item.initials}</div>
                      <div>
                        <strong>{item.name}</strong>
                        <small>{item.handle}</small>
                      </div>
                    </div>
                    <span>{item.wins}</span>
                    <b>{item.rating.toLocaleString()}</b>
                    <span className="green">+{index + 1}0</span>
                  </div>
                ))}
              </section>
            </>
          )}

          {/* HISTORY */}

          {page === "Match History" && (
            <>
              <div className="page-heading">
                <div>
                  <div className="eyebrow">YOUR TRACK RECORD</div>
                  <h1>Match history</h1>
                  <p>Review your completed coding battles.</p>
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

                {history.length === 0 ? (
                  <div className="empty-submissions">
                    <History size={22} />
                    <p>Your completed matches will appear here.</p>
                  </div>
                ) : (
                  history.map((item) => (
                    <div className="history-row" key={item.id}>
                      <div className="history-problem">
                        <div
                          className={`result-icon ${item.result === "Win" ? "won" : "lost"}`}
                        >
                          {item.result === "Win" ? (
                            <Check size={15} />
                          ) : (
                            <X size={15} />
                          )}
                        </div>
                        <div>
                          <strong>{item.problem}</strong>
                          <small>
                            {item.id} · vs {item.opponent}
                          </small>
                        </div>
                      </div>
                      <span>{item.date}</span>
                      <span
                        className={`result-label ${item.result === "Win" ? "green" : "red"}`}
                      >
                        {item.result}
                      </span>
                      <b>{item.rating}</b>
                    </div>
                  ))
                )}
              </section>
            </>
          )}
        </div>

        <footer className="footer">
          <span className="footer-left">
            <strong>CodeVersus</strong> · Think fast. Code faster.
          </span>

          <span className="footer-right">© Paresh R. All rights reserved.</span>
        </footer>
      </main>

      {/* NOTIFICATION */}

      {notice && (
        <div className="toast">
          <span className="toast-dot" />
          {notice}
          <button onClick={() => setNotice("")}>
            <X size={14} />
          </button>
        </div>
      )}

      {/* SETTINGS */}

      {showSettings && (
        <div className="modal-backdrop" onClick={() => setShowSettings(false)}>
          <div className="profile-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <div>
                <div className="eyebrow">PLAYER SETTINGS</div>
                <h3>Your profile</h3>
              </div>
              <button
                className="icon-button"
                onClick={() => setShowSettings(false)}
              >
                <X size={18} />
              </button>
            </div>

            <label>Display name</label>
            <input
              className="profile-input"
              value={profile}
              maxLength={24}
              onChange={(e) => setProfile(e.target.value)}
            />

            <p className="modal-note">
              Your display name appears in the competition workspace.
            </p>

            <button
              className="primary-button full"
              onClick={() => {
                setShowSettings(false);
                notify("Profile updated.");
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

/* ==========================================
   STAT CARD
========================================== */

function Stat({ icon: Icon, label, value, change }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{label}</span>
        <div className="stat-icon">
          <Icon size={17} />
        </div>
      </div>
      <div className="stat-value">{value}</div>
      <div className="stat-change">{change}</div>
    </div>
  );
}

export default App;
