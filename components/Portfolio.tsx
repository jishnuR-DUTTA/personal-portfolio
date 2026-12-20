"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import {
  Github,
  Terminal,
  Download,
  ArrowUpRight,
  Layers,
  Code2,
  Mail,
  Menu,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  X,
  BrainCircuit,
  Radar,
  Cpu,
  Car,
  Linkedin,
  GraduationCap,
} from "lucide-react";
import Markdown from "./Markdown";
import type { Profile } from "../lib/data";
type Repo = {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  language: string | null;
};
function event(kind: string, target = "") {
  void fetch("/api/events", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ kind, target }),
    keepalive: true,
  }).catch(() => {});
}
function safe(url: string) {
  if (url === "/resume.pdf") return url;
  try {
    return new URL(url).protocol === "https:" ? url : undefined;
  } catch {
    return undefined;
  }
}
export default function Portfolio({ profile: p }: { profile: Profile }) {
  const [githubProfile, setGithubProfile] = useState<{
    markdown: string;
    path: string;
  } | null>(null);
  const [owner, setOwner] = useState("jishnuR-DUTTA");
  const [menu, setMenu] = useState(false);
  const [repos, setRepos] = useState<Repo[]>([]);
  const [repoStatus, setRepoStatus] = useState("Loading repositories…");
  const [cmd, setCmd] = useState("");
  const [lines, setLines] = useState(["Welcome! Type help to explore."]);
  useEffect(() => {
    if (!sessionStorage.getItem("portfolio-visit")) {
      event("visit");
      sessionStorage.setItem("portfolio-visit", "1");
    }
    const refresh = () =>
      fetch("/api/github", { cache: "no-store" })
        .then((r) => r.json())
        .then((d) => {
          setRepos(d.repos ?? []);
          setGithubProfile(d.profile ?? null);
          setOwner(d.username ?? "jishnuR-DUTTA");
          setRepoStatus(d.message ?? "No public repositories found.");
        })
        .catch(() => setRepoStatus("GitHub unavailable."));
    void refresh();
    const timer = setInterval(refresh, 300000);
    return () => clearInterval(timer);
  }, []);
  function run(e: React.FormEvent) {
    e.preventDefault();
    const c = cmd.trim().toLowerCase();
    setCmd("");
    if (c === "clear") {
      setLines([]);
      return;
    }
    const answers: Record<string, string> = {
      help: "Commands: about, skills, projects, resume, contact, clear",
      about: p.about,
      skills: p.skills,
      projects: p.projects.map((x) => x.title).join("\n"),
      resume: p.resume
        ? "Use the Resume section to view or download."
        : "Resume not uploaded yet.",
      contact: p.email || "Contact details coming soon.",
    };
    setLines((x) => [
      ...x,
      `$ ${c}`,
      answers[c] ?? "Unknown command. Type help.",
    ]);
  }
  const [slide, setSlide] = useState(0);
  const names = p.name.trim().split(/\s+/);
  const art = ["Trefoil", "Infinity", "Wave"];
  return (
    <div className="portfolio">
      <div id="home" className={"stage scene-" + slide}>
        <header className="frame mast">
          <a href="#home" className="logo" aria-label="JRD home">
            <svg width="36" height="38" viewBox="0 0 36 38" aria-hidden="true">
              <path
                d="M4 4 L31 19 L4 34 Z"
                fill="none"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path d="M11 15 L18 19 L11 23Z" fill="#ffad95" />
            </svg>
            JRD
          </a>
          <nav className={menu ? "open" : ""} id="links" aria-label="Main">
            {["home", "about", "skills", "projects", "github"].map((s) => (
              <a key={s} onClick={() => setMenu(false)} href={"#" + s}>
                {s === "github" ? "GitHub" : s}
              </a>
            ))}
          </nav>
          <a href="#contact" className="pill" onClick={() => setMenu(false)}>
            Contact <ArrowUpRight size={17} />
          </a>
          <button
            className="toggle"
            aria-label="Toggle navigation"
            aria-controls="links"
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </header>
        <div className="frame intro">
          <div className="copy">
            <p className="status">
              <i />
              Open to opportunities
            </p>
            <h1>
              {names.length > 1 ? names.slice(0, -1).join(" ") : names[0]}
              {names.length > 1 && (
                <>
                  {" "}
                  <br />
                  {names[names.length - 1]}
                </>
              )}
              <span>.</span>
            </h1>
            <p className="role">{p.headline}</p>
            <div className="actions">
              <a className="pill solid" href="#projects">
                View projects <ArrowDown size={18} />
              </a>
              <a
                className="pill"
                href={safe(p.resume) || "#resume"}
                target={safe(p.resume) ? "_blank" : undefined}
                rel="noreferrer"
                onClick={() => safe(p.resume) && event("resume")}
              >
                Resume <Download size={17} />
              </a>
            </div>
          </div>
          <div className="gallery">
            <div className="object">
              <div className="orbit" />
              <Image
                unoptimized
                priority
                key={slide}
                src={"/sculpture" + slide + ".webp"}
                width={1440}
                height={1440}
                alt={"Abstract iridescent sculpture � " + art[slide]}
              />
              <i className="orb one" />
              <i className="orb two" />
              <i className="orb three" />
            </div>
          </div>
        </div>
        <div className="frame stage-foot">
          <div className="social">
            <a aria-label="GitHub" href={"https://github.com/" + owner}>
              <Github />
            </a>
            {safe(p.linkedin) && (
              <a aria-label="LinkedIn" href={safe(p.linkedin)}>
                <Linkedin />
              </a>
            )}
            {p.email && (
              <a aria-label="Email" href={"mailto:" + p.email}>
                <Mail />
              </a>
            )}
          </div>
          <a href="#projects" className="scroll">
            Scroll down <ArrowDown size={15} />
          </a>
          <div className="controls">
            <span aria-live="polite">
              0{slide + 1} <b /> 0{art.length}
            </span>
            <button
              aria-label="Previous sculpture"
              onClick={() => setSlide((slide + art.length - 1) % art.length)}
            >
              <ArrowLeft />
            </button>
            <button
              aria-label="Next sculpture"
              onClick={() => setSlide((slide + 1) % art.length)}
            >
              <ArrowRight />
            </button>
          </div>
        </div>
      </div>
      <main className="frame content">
        <section id="projects" className="section-gap">
          <p className="eyebrow">01 / Portfolio</p>
          <h2>Selected projects.</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {p.projects.map((x, i) => (
              <article className={`panel project-card `} key={x.id}>
                <div className={`project-art art-${i % 4}`}>
                  <div className="flex items-center gap-4">
                    {x.id === "nlp" ? (
                      <BrainCircuit size={56} strokeWidth={1} />
                    ) : x.id === "rover" ? (
                      <Radar size={56} strokeWidth={1} />
                    ) : x.id === "iot" ? (
                      <Cpu size={56} strokeWidth={1} />
                    ) : x.id === "traffic" ? (
                      <Car size={56} strokeWidth={1} />
                    ) : (
                      <Layers size={56} strokeWidth={1} />
                    )}
                    <span className="font-mono text-2xl">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </div>
                </div>
                <div className="pt-5">
                  <h3 className="font-semibold text-2xl tracking-tight">
                    {x.title}
                  </h3>
                  <p className="muted my-3 max-w-2xl">{x.description}</p>
                  <div className="flex flex-wrap gap-2">
                    {x.stack
                      .split(",")
                      .filter(Boolean)
                      .map((t, j) => (
                        <span className="tag" key={j}>
                          {t.trim()}
                        </span>
                      ))}
                  </div>
                  {safe(x.url) && (
                    <a
                      className="btn mt-5"
                      href={safe(x.url)}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => event("project", x.id)}
                    >
                      View repository <ArrowUpRight size={15} />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
        <section
          id="about"
          className="section-gap grid md:grid-cols-[1fr_1.2fr] gap-5"
        >
          <div>
            <p className="eyebrow">02 / About</p>
            <h2>About me.</h2>
          </div>
          <div className="panel">
            <p className="text-lg muted">{p.about}</p>
            <div className="mt-6 border-t border-zinc-800 pt-5">
              <GraduationCap className="text-indigo-300 mb-3" />
              <h3 className="font-semibold">RV University · 2023–2027</h3>
              <p className="muted">B.Tech. CSE, Data Science and Engineering</p>
              <h3 className="font-semibold mt-4">
                National Center for Excellence
              </h3>
              <p className="muted">
                CBSE · Secondary 2021 · Senior Secondary 2023
              </p>
            </div>
          </div>
        </section>
        <section id="skills" className="section-gap">
          <p className="eyebrow">03 / Expertise</p>
          <h2>Technical toolkit.</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {p.skills
              .split("\n")
              .filter(Boolean)
              .map((s, i) => (
                <article className="panel" key={i}>
                  <Code2 size={22} className="text-indigo-300 mb-4" />
                  <h3 className="font-semibold mb-3">{s.split(":")[0]}</h3>
                  <div className="flex flex-wrap gap-2">
                    {s
                      .split(":")
                      .slice(1)
                      .join(":")
                      .split(",")
                      .filter(Boolean)
                      .map((t, j) => (
                        <span key={j} className="tag">
                          {t.trim()}
                        </span>
                      ))}
                  </div>
                </article>
              ))}
          </div>
        </section>
        <section id="github" className="section-gap">
          <p className="eyebrow">04 / Open source</p>
          <h2 className="repos">GitHub repositories.</h2>
          <a className="btn mb-4" href="https://github.com/jishnuR-DUTTA">
            View GitHub profile <ArrowUpRight size={15} />
          </a>
          {githubProfile && (
            <details className="panel mb-5">
              <summary className="cursor-pointer font-semibold">
                GitHub profile README
              </summary>
              <Markdown
                content={githubProfile.markdown}
                owner={owner}
                repo={owner}
                path={githubProfile.path}
              />
            </details>
          )}
          {repos.length === 0 ? (
            <p className="panel muted">{repoStatus}</p>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {repos.map((r) => (
                <a
                  className="panel project-card"
                  key={r.id}
                  href={"/projects/" + encodeURIComponent(r.name)}
                  onClick={() => event("project", r.name)}
                >
                  <div className="flex justify-between gap-3">
                    <b className="break-all">{r.name}</b>
                    <ArrowUpRight size={18} />
                  </div>
                  <p className="muted my-3">
                    {r.description || "Public repository"}
                  </p>
                  <span className="tag">{r.language || "Code"}</span>
                </a>
              ))}
            </div>
          )}
        </section>
        <section className="section-gap panel !p-0 overflow-hidden">
          <div className="flex items-center gap-2 px-5 py-3 border-b border-zinc-800">
            <span className="size-2.5 rounded-full bg-red-400" />
            <span className="size-2.5 rounded-full bg-yellow-400" />
            <span className="size-2.5 rounded-full bg-green-400" />
            <span className="mx-auto text-xs muted font-mono">
              visitor@portfolio
            </span>
            <Terminal size={16} />
          </div>
          <div className="p-5">
            <h2 className="!text-xl">Explore through the terminal</h2>
            <div
              className="font-mono text-sm text-emerald-300 h-44 overflow-auto whitespace-pre-wrap break-words"
              aria-live="polite"
            >
              {lines.join("\n")}
            </div>
            <form onSubmit={run} className="flex gap-2">
              <input
                aria-label="Terminal command"
                value={cmd}
                onChange={(e) => setCmd(e.target.value)}
                placeholder="Type help"
              />
              <button className="btn" type="submit">
                Run
              </button>
            </form>
          </div>
        </section>
        <section id="resume" className="section-gap panel">
          <p className="eyebrow">05 / Credentials</p>
          <h2>Resume.</h2>
          {safe(p.resume) ? (
            <>
              <a
                className="btn primary mb-5"
                href={safe(p.resume)}
                target="_blank"
                rel="noreferrer"
                onClick={() => event("resume")}
              >
                <Download size={17} /> Open / download PDF
              </a>
              <iframe
                loading="lazy"
                title="Resume PDF"
                src={safe(p.resume)}
                className="w-full h-[600px] rounded-lg"
              />
            </>
          ) : (
            <p className="muted">Resume will appear here after upload.</p>
          )}
        </section>
        <section
          id="contact"
          className="section-gap panel contact !p-8 md:!p-12"
        >
          <p className="eyebrow">06 / Contact</p>
          <h2 className="!text-4xl md:!text-5xl">Let's connect.</h2>
          <p className="muted mb-6">Interested in my work? Get in touch.</p>
          <div className="flex flex-wrap gap-3">
            {p.email && (
              <a className="btn primary" href={"mailto:" + p.email}>
                <Mail size={16} /> Email me
              </a>
            )}
            {safe(p.linkedin) && (
              <a className="btn" href={safe(p.linkedin)}>
                LinkedIn <ArrowUpRight size={16} />
              </a>
            )}
            {!p.email && !p.linkedin && (
              <p className="muted">Contact details coming soon.</p>
            )}
          </div>
        </section>
      </main>
      <footer className="frame py-8 flex justify-between text-xs muted">
        <span>{p.name} · Personal portfolio</span>
        <a href="/admin">Admin</a>
      </footer>
    </div>
  );
}
