import { FormEvent, ReactNode, useEffect, useRef, useState } from "react";

type Page =
  | "home"
  | "search"
  | "tuition"
  | "transcript"
  | "services"
  | "actions"
  | "swipe"
  | "placeholder";
type TranscriptState = "default" | "pending" | "success" | "failure";

const servicePages = [
  {
    title: "Academic records",
    cards: [
      ["Your records", "View grades · View degree progress"],
      ["Actions", "Check my grades · Request a transcript"],
      ["Recent update", "Fall 2026 grades available Dec 18"],
    ],
  },
  {
    title: "Financial account",
    cards: [
      ["Balance", "$0.00 outstanding"],
      ["Actions", "Pay fees · View payment history"],
      ["Deadline", "Next payment deadline: Winter 2027 fees due Jan 5"],
    ],
  },
  {
    title: "Manage classes",
    cards: [
      ["Current term", "Fall 2026"],
      ["Actions", "Build my schedule · Add or drop a course"],
      ["Registration", "Check my waitlist status"],
    ],
  },
  {
    title: "Profile",
    cards: [
      ["Contact details", "Keep your information up to date"],
      ["Actions", "Update my address · Change my contact details"],
      ["Documents", "View my documents"],
    ],
  },
  {
    title: "Help and support",
    cards: [
      ["Service Hub", "Mon–Fri 8:30–4:30"],
      ["Actions", "Talk to a person · Browse common questions"],
      ["Campus support", "Find student services"],
    ],
  },
];

const Icon = ({
  name,
  size = 20,
}: {
  name: "search" | "bell" | "help" | "user" | "arrow" | "check" | "menu";
  size?: number;
}) => {
  const paths = {
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </>
    ),
    bell: (
      <>
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
        <path d="M10 21h4" />
      </>
    ),
    help: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M9.8 9a2.4 2.4 0 1 1 3.7 2c-1.5.9-1.5 1.5-1.5 2.4" />
        <path d="M12 17h.01" />
      </>
    ),
    user: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4.5 21a7.5 7.5 0 0 1 15 0" />
      </>
    ),
    arrow: (
      <>
        <path d="M5 12h14" />
        <path d="m14 7 5 5-5 5" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    menu: (
      <>
        <path d="M4 7h16M4 12h16M4 17h16" />
      </>
    ),
  };
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
};

const searchSuggestions = [
  "Did my tuition payment go through?",
  "Request an official transcript",
  "Check my grades",
];

function SearchField({
  onSearch,
  compact = false,
}: {
  onSearch: (value: string) => void;
  compact?: boolean;
}) {
  const [value, setValue] = useState("");
  const [open, setOpen] = useState(false);
  const run = (text: string) => {
    setOpen(false);
    onSearch(text);
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    run(value);
  };
  return (
    <form
      className={`search-field ${compact ? "compact" : ""}`}
      onSubmit={submit}
      role="search"
      onFocus={() => setOpen(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpen(false);
      }}
    >
      <label className="sr-only" htmlFor={compact ? "header-search" : "home-search"}>
        Search Student Home
      </label>
      <Icon name="search" size={compact ? 18 : 22} />
      <input
        id={compact ? "header-search" : "home-search"}
        value={value}
        autoComplete="off"
        onChange={(e) => setValue(e.target.value)}
        placeholder={compact ? "Search" : "Search for a task, service, or question..."}
      />
      <button type="submit" aria-label="Submit search">
        Search
      </button>
      {open && (
        <div className="search-suggestions" aria-label="Suggested searches">
          <p>Try searching for</p>
          {searchSuggestions.map((text) => (
            <button
              type="button"
              key={text}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                setValue(text);
                run(text);
              }}
            >
              <Icon name="search" size={16} />
              {text}
            </button>
          ))}
        </div>
      )}
    </form>
  );
}

function Header({ go, onSearch }: { go: (page: Page) => void; onSearch: (value: string) => void }) {
  return (
    <header className="site-header">
      <button className="brand" onClick={() => go("home")} aria-label="Student Home, return home">
        <span className="brand-mark">S</span>
        <span>Student Home</span>
      </button>
      <div className="header-search">
        <SearchField compact onSearch={onSearch} />
      </div>
      <nav className="header-links" aria-label="Utility navigation">
        <button onClick={() => go("placeholder")}>
          <Icon name="bell" />
          <span>Notifications</span>
        </button>
        <button onClick={() => go("placeholder")}>
          <Icon name="help" />
          <span>Help</span>
        </button>
        <button onClick={() => go("placeholder")}>
          <Icon name="user" />
          <span>Profile</span>
        </button>
      </nav>
    </header>
  );
}

function Footer({ go }: { go: (page: Page) => void }) {
  return (
    <footer>
      <p>
        Can’t find it? <button onClick={() => go("placeholder")}>Talk to a person</button>{" "}
        <span>·</span> Service Hub, Mon–Fri 8:30–4:30
      </p>
    </footer>
  );
}

function Sidebar({
  go,
  current,
}: {
  go: (page: Page, swipeIndex?: number) => void;
  current: Page;
}) {
  const links: [string, Page, number?][] = [
    ["Home", "home"],
    ["Academics", "swipe", 0],
    ["Finances", "tuition"],
    ["Records", "transcript"],
    ["Profile", "placeholder"],
    ["All services", "services"],
  ];
  return (
    <aside className="sidebar" aria-label="Primary navigation">
      <p className="sidebar-label">Student portal</p>
      {links.map(([label, page, index]) => (
        <button
          key={label}
          className={current === page ? "active" : ""}
          onClick={() => go(page, index)}
        >
          <span>{label}</span>
          <Icon name="arrow" size={17} />
        </button>
      ))}
    </aside>
  );
}

function Chip({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button className="chip" onClick={onClick}>
      {children}
      <Icon name="arrow" size={16} />
    </button>
  );
}

function QuickAction({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button className="quick-action" onClick={onClick}>
      <span>{children}</span>
      <Icon name="arrow" />
    </button>
  );
}

function AreaCard({
  eyebrow,
  title,
  links,
  onOpen,
  onLink,
}: {
  eyebrow: string;
  title: string;
  links: string[];
  onOpen: () => void;
  onLink?: (link: string) => void;
}) {
  return (
    <article className="area-card">
      <div className="area-card-heading">
        <div>
          <p>{eyebrow}</p>
          <h3>{title}</h3>
        </div>
        <button onClick={onOpen} aria-label={`Open ${title}`}>
          <Icon name="arrow" />
        </button>
      </div>
      <ul>
        {links.map((link) => (
          <li key={link}>
            <button onClick={() => (onLink ? onLink(link) : onOpen())}>{link}</button>
          </li>
        ))}
      </ul>
    </article>
  );
}

function Tracker({ stage }: { stage: number }) {
  return (
    <div className="tracker" aria-label="Transcript request progress">
      {["Submitted", "Processing", "Sent"].map((step, i) => (
        <div
          className={i < stage ? "complete" : ""}
          key={step}
          aria-current={i === stage - 1 ? "step" : undefined}
        >
          <span>{i < stage ? <Icon name="check" size={16} /> : i + 1}</span>
          <p>{step}</p>
        </div>
      ))}
    </div>
  );
}

function Home({
  go,
  submitted,
  stage,
}: {
  go: (page: Page, swipeIndex?: number) => void;
  submitted: boolean;
  stage: number;
}) {
  return (
    <div className="page home-page">
      <section className="welcome">
        <p className="eyebrow">Seneca Polytechnic</p>
        <h1>Good morning, Jamie</h1>
        <p>What do you need to do today?</p>
      </section>
      <div className="home-search-mobile">
        <SearchField onSearch={(v) => routeSearch(v, go)} />
      </div>
      {submitted && (
        <section className="submission-card">
          <div aria-live="polite">
            <p className="eyebrow">Official transcript</p>
            <h2>{stage >= 3 ? "Your transcript has been sent" : "Your request is processing"}</h2>
            <p>{stage >= 3 ? "Check your email for confirmation." : "Expected by Nov 25"}</p>
          </div>
          <Tracker stage={stage} />
        </section>
      )}
      <section aria-labelledby="attention-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Stay on track</p>
            <h2 id="attention-title">Items requiring attention</h2>
          </div>
          <span className="count">3 items</span>
        </div>
        <div className="chips">
          <Chip onClick={() => go("tuition")}>Fee deadline</Chip>
          <Chip onClick={() => go("placeholder")}>Missing document</Chip>
          <Chip onClick={() => go("transcript")}>
            {submitted ? "Transcript request in progress" : "Request a transcript"}
          </Chip>
        </div>
      </section>
      <section aria-labelledby="quick-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Common tasks</p>
            <h2 id="quick-title">Quick actions</h2>
          </div>
          <button className="text-link" onClick={() => go("actions")}>
            View all actions <Icon name="arrow" size={17} />
          </button>
        </div>
        <div className="quick-grid">
          <QuickAction onClick={() => go("tuition")}>Pay my fees</QuickAction>
          <QuickAction onClick={() => go("placeholder")}>Build my schedule</QuickAction>
          <QuickAction onClick={() => go("transcript")}>Request a transcript</QuickAction>
        </div>
      </section>
      <section aria-labelledby="area-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Explore services</p>
            <h2 id="area-title">Browse by area</h2>
          </div>
          <button className="text-link" onClick={() => go("services")}>
            All services <Icon name="arrow" size={17} />
          </button>
        </div>
        <div className="area-grid">
          <AreaCard
            eyebrow="Learning and progress"
            title="Academics"
            links={["Check my grades", "View my degree progress", "View my course history"]}
            onOpen={() => go("swipe", 0)}
          />
          <AreaCard
            eyebrow="Fees and payments"
            title="Finances"
            links={["View my account balance", "View my payment history", "Download my tax forms"]}
            onOpen={() => go("swipe", 1)}
            onLink={(link) => (link.includes("balance") ? go("tuition") : go("swipe", 1))}
          />
        </div>
      </section>
    </div>
  );
}

function TuitionPage({ go }: { go: (page: Page) => void }) {
  return (
    <div className="page narrow-page">
      <div className="breadcrumb">
        Finances <span>/</span> Pay my fees
      </div>
      <p className="eyebrow">Financial account</p>
      <h1>Tuition status</h1>
      <p className="lede">View your payment status and upcoming deadlines.</p>
      <div className="status-card success-status">
        <span className="status-icon">
          <Icon name="check" size={26} />
        </span>
        <div>
          <h2>Fall 2026 tuition received</h2>
          <p>Payment received on Aug 28.</p>
        </div>
      </div>
      <div className="stat-grid">
        <div className="stat">
          <p>Current balance</p>
          <strong>$0.00</strong>
          <span>outstanding</span>
        </div>
        <div className="stat">
          <p>Next deadline</p>
          <strong>Jan 5</strong>
          <span>Winter 2027 fees due</span>
        </div>
      </div>
      <div className="summary-line">
        <Icon name="check" size={18} /> Fall 2026 tuition received on Aug 28. Balance: $0.00
        outstanding. Next deadline: Winter 2027 fees due Jan 5.
      </div>
      <div className="button-row">
        <button className="primary-button" onClick={() => go("placeholder")}>
          View payment history
        </button>
        <button className="secondary-button" onClick={() => go("placeholder")}>
          Download receipt
        </button>
      </div>
    </div>
  );
}

function TranscriptPage({
  state,
  setState,
  submit,
  stage,
}: {
  state: TranscriptState;
  setState: (s: TranscriptState) => void;
  submit: () => void;
  stage: number;
}) {
  const [option, setOption] = useState("standard");
  return (
    <div className="page narrow-page">
      <div className="breadcrumb">
        Academic records <span>/</span> Request a transcript
      </div>
      <p className="eyebrow">Academic records</p>
      <h1>Request an official transcript</h1>
      <p className="lede">Choose a delivery option. You’ll review the cost before submitting.</p>
      {state === "default" && (
        <>
          <fieldset className="option-list">
            <legend>Delivery options</legend>
            {[
              ["standard", "Standard", "3–5 business days", "$10"],
              ["rush", "Rush", "1–2 business days", "$25"],
              ["electronic", "Electronic", "Same day", "$15"],
            ].map(([id, label, time, price]) => (
              <label className={option === id ? "selected" : ""} key={id}>
                <input
                  type="radio"
                  name="delivery"
                  checked={option === id}
                  onChange={() => setOption(id)}
                />
                <span>
                  <strong>{label}</strong>
                  <small>{time}</small>
                </span>
                <b>{price}</b>
              </label>
            ))}
          </fieldset>
          <button className="primary-button submit-button" onClick={submit}>
            Request official transcript
          </button>
          <button className="simulate-link" onClick={() => setState("failure")}>
            Preview a connection failure
          </button>
        </>
      )}
      {state === "pending" && (
        <div className="feedback-card" role="status">
          <span className="spinner" />
          <h2>Sending your request…</h2>
          <p>Please keep this page open. This usually takes a few seconds.</p>
        </div>
      )}
      {state === "success" && (
        <div className="feedback-card success-feedback" role="status">
          <span className="status-icon">
            <Icon name="check" size={26} />
          </span>
          <h2>Request submitted.</h2>
          <p>Your official transcript will be sent by Nov 25.</p>
          <Tracker stage={stage} />
        </div>
      )}
      {state === "failure" && (
        <div className="feedback-card error-feedback" role="alert">
          <span className="error-mark">!</span>
          <h2>We couldn’t send your request.</h2>
          <p>You were not charged. Check your connection, then try again.</p>
          <button className="primary-button" onClick={submit}>
            Try again
          </button>
        </div>
      )}
      {state !== "default" && state !== "pending" && (
        <button className="text-link state-reset" onClick={() => setState("default")}>
          Start a new request
        </button>
      )}
    </div>
  );
}

const serviceAreas = [
  ["Financial account", ["Pay my fees", "View my account balance", "Download my tax forms"]],
  ["Academic records", ["Check my grades", "Request a transcript", "View my degree progress"]],
  ["Manage classes", ["Build my schedule", "Add or drop a course", "Check my waitlist"]],
  ["Profile", ["Update my address", "Change my contact details", "View my documents"]],
] as const;

function ServicesPage({ go }: { go: (p: Page, index?: number) => void }) {
  const swipePageByArea = [1, 0, 2, 3];
  const handle = (area: string, link?: string, i?: number) => {
    if (link?.includes("fees") || link?.includes("balance")) go("tuition");
    else if (link?.includes("transcript")) go("transcript");
    else if (i !== undefined) go("swipe", swipePageByArea[i]);
    else go("placeholder");
  };
  return (
    <div className="page">
      <p className="eyebrow">Service directory</p>
      <h1>All services</h1>
      <p className="lede">Each area contains direct links to related pages.</p>
      <div className="services-grid">
        {serviceAreas.map(([title, links], i) => (
          <article className="service-card" key={title}>
            <button className="service-title" onClick={() => handle(title, undefined, i)}>
              {title}
              <Icon name="arrow" />
            </button>
            {links.map((link) => (
              <button className="service-link" key={link} onClick={() => handle(title, link)}>
                {link}
                <Icon name="arrow" size={16} />
              </button>
            ))}
          </article>
        ))}
      </div>
    </div>
  );
}

function ActionsPage({ go }: { go: (p: Page) => void }) {
  const actions = [
    ["Pay my fees", "tuition"],
    ["Build my schedule", "placeholder"],
    ["Check my grades", "placeholder"],
    ["Request a transcript", "transcript"],
    ["Update my information", "placeholder"],
    ["Get help", "placeholder"],
  ] as [string, Page][];
  return (
    <div className="page narrow-page">
      <p className="eyebrow">Direct actions</p>
      <h1>What do you need to do?</h1>
      <p className="lede">Every link starts with an action and opens that task directly.</p>
      <div className="action-list">
        {actions.map(([label, page]) => (
          <button key={label} onClick={() => go(page)}>
            <span>{label}</span>
            <Icon name="arrow" />
          </button>
        ))}
      </div>
    </div>
  );
}

function SearchPage({ query, go }: { query: string; go: (p: Page) => void }) {
  return (
    <div className="page narrow-page search-page">
      <p className="eyebrow">Search</p>
      <h1>No matches for “{query || "your search"}”</h1>
      <p className="lede">
        Try a shorter phrase, check the spelling, or choose one of these common tasks.
      </p>
      <div className="suggestions">
        <QuickAction onClick={() => go("tuition")}>Pay my fees</QuickAction>
        <QuickAction onClick={() => go("transcript")}>Request a transcript</QuickAction>
        <QuickAction onClick={() => go("services")}>Browse all services</QuickAction>
      </div>
    </div>
  );
}

function SwipePage({
  index,
  setIndex,
  go,
}: {
  index: number;
  setIndex: (n: number) => void;
  go: (p: Page) => void;
}) {
  const touch = useRef<number | null>(null);
  const service = servicePages[index];
  const move = (direction: number) => {
    const next = index + direction;
    if (next >= 0 && next <= 4) setIndex(next);
  };
  return (
    <div
      className="page swipe-page"
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touch.current === null) return;
        const distance = e.changedTouches[0].clientX - touch.current;
        if (Math.abs(distance) > 45) move(distance > 0 ? -1 : 1);
        touch.current = null;
      }}
    >
      <p className="eyebrow">Browse by area</p>
      <h1>{service.title}</h1>
      <p className="page-count">Page {index + 1} of 5</p>
      <div className="carousel">
        <button
          className="carousel-arrow previous"
          onClick={() => move(-1)}
          disabled={index === 0}
          aria-label="Previous service page"
        >
          ←
        </button>
        <div className="swipe-card">
          {service.cards.map(([title, content], cardIndex) => (
            <div className="swipe-info" key={title}>
              <p>{title}</p>
              {content.split(" · ").map((part, i) => {
                const action = part.toLowerCase().includes("pay fees")
                  ? () => go("tuition")
                  : part.toLowerCase().includes("transcript")
                    ? () => go("transcript")
                    : undefined;
                return action ? (
                  <span key={part}>
                    <button className="inline-link" onClick={action}>
                      {part}
                    </button>
                    {i === 0 && content.includes(" · ") ? " · " : ""}
                  </span>
                ) : (
                  <strong key={part}>
                    {part}
                    {i === 0 && content.includes(" · ") ? " · " : ""}
                  </strong>
                );
              })}
            </div>
          ))}
        </div>
        <button
          className="carousel-arrow next"
          onClick={() => move(1)}
          disabled={index === 4}
          aria-label="Next service page"
        >
          →
        </button>
      </div>
      <div className="dots" aria-label="Choose service page">
        {servicePages.map((s, i) => (
          <button
            key={s.title}
            onClick={() => setIndex(i)}
            className={i === index ? "active" : ""}
            aria-label={`Page ${i + 1}: ${s.title}`}
          />
        ))}
      </div>
      <p className="swipe-hint">
        Swipe left or right to move between service pages
        {index === 0 ? " (first page)" : index === 4 ? " (last page)" : ""}
      </p>
    </div>
  );
}

function Placeholder({ go }: { go: (page: Page) => void }) {
  return (
    <div className="page narrow-page placeholder">
      <p className="eyebrow">Not in this prototype</p>
      <h1>This page isn’t part of the prototype yet.</h1>
      <p className="lede">
        In the real Student Home this link would open that service. To try the prototype, confirm
        your tuition was received, or request an official transcript.
      </p>
      <button className="primary-button" onClick={() => go("home")}>
        Back to Student Home
      </button>
    </div>
  );
}

function routeSearch(
  value: string,
  go: (p: Page, index?: number) => void,
  setQuery?: (v: string) => void,
) {
  const t = value.trim().toLowerCase();
  const has = (words: string[]) => words.some((w) => t.includes(w));
  if (has(["transcript", "official", "record"])) go("transcript");
  else if (has(["tuition", "fee", "balance", "payment", "paid", "pay", "owe", "receipt", "deadline"]))
    go("tuition");
  else if (has(["grade", "mark", "gpa", "degree"])) go("swipe", 0);
  else if (has(["schedule", "course", "class", "address", "document", "waitlist", "hold", "tax"]))
    go("services");
  else {
    setQuery?.(value.trim());
    go("search");
  }
}

function DemoGuide({ onReset }: { onReset: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="demo-guide">
      {open && (
        <div className="demo-panel" id="demo-panel" role="region" aria-label="Demo guide">
          <h2>Try these two tasks</h2>
          <ol>
            <li>
              <strong>Task A:</strong> Confirm your Fall 2026 tuition was received.
            </li>
            <li>
              <strong>Task B:</strong> Request an official transcript, then check its status.
            </li>
          </ol>
          <p>
            Every route works: header search, quick actions, attention chips, the sidebar, All
            services and the action list. On a phone, areas open as swipe pages.
          </p>
          <p>
            On the transcript page, “Preview a connection failure” shows the error state.
          </p>
          <button className="secondary-button" onClick={onReset}>
            Reset demo
          </button>
        </div>
      )}
      <button
        className="demo-toggle"
        aria-expanded={open}
        aria-controls="demo-panel"
        onClick={() => setOpen(!open)}
      >
        {open ? "Close guide" : "Demo guide"}
      </button>
    </div>
  );
}

export default function App() {
  const [page, setPage] = useState<Page>("home");
  const [query, setQuery] = useState("");
  const [transcriptState, setTranscriptState] = useState<TranscriptState>("default");
  const [submitted, setSubmitted] = useState(false);
  const [swipeIndex, setSwipeIndex] = useState(1);
  const [stage, setStage] = useState(0);
  const timers = useRef<number[]>([]);
  const firstRender = useRef(true);

  const go = (next: Page, index?: number) => {
    if (typeof index === "number") setSwipeIndex(index);
    setPage(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const search = (value: string) => routeSearch(value, go, setQuery);
  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  const submitTranscript = () => {
    clearTimers();
    setTranscriptState("pending");
    setStage(0);
    timers.current = [
      window.setTimeout(() => {
        setTranscriptState("success");
        setSubmitted(true);
        setStage(1);
      }, 1500),
      window.setTimeout(() => setStage(2), 6000),
      window.setTimeout(() => setStage(3), 11000),
    ];
  };
  const resetDemo = () => {
    clearTimers();
    setTranscriptState("default");
    setSubmitted(false);
    setStage(0);
    setSwipeIndex(1);
    setQuery("");
    go("home");
  };
  useEffect(() => clearTimers, []);
  useEffect(() => {
    document.title =
      page === "home"
        ? "Student Home | Seneca Polytechnic"
        : `${page[0].toUpperCase() + page.slice(1)} | Student Home`;
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const heading = document.querySelector<HTMLElement>("#main-content h1");
    if (heading) {
      heading.setAttribute("tabindex", "-1");
      heading.focus({ preventScroll: true });
    }
  }, [page]);

  return (
    <div className="app-shell">
      <Header go={go} onSearch={search} />
      <div className="body-shell">
        <Sidebar go={go} current={page} />
        <main id="main-content">
          {page === "home" && <Home go={go} submitted={submitted} stage={stage} />}
          {page === "tuition" && <TuitionPage go={go} />}
          {page === "transcript" && (
            <TranscriptPage
              state={transcriptState}
              setState={setTranscriptState}
              submit={submitTranscript}
              stage={stage}
            />
          )}
          {page === "services" && <ServicesPage go={go} />}
          {page === "actions" && <ActionsPage go={go} />}
          {page === "search" && <SearchPage query={query} go={go} />}
          {page === "swipe" && <SwipePage index={swipeIndex} setIndex={setSwipeIndex} go={go} />}
          {page === "placeholder" && <Placeholder go={go} />}
        </main>
      </div>
      <Footer go={go} />
      <DemoGuide onReset={resetDemo} />
    </div>
  );
}
