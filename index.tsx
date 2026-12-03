import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { useState, type FormEvent, type ReactNode } from "react";
import { Compass, Map, MessageCircle, ShieldCheck, Loader2, Send, CalendarCheck, GraduationCap, Hammer, IdCard } from "lucide-react";
import {
  discoverCareers, getWeeklyPlan, getProjectBlueprint, getSkillChallenge, optimizeResume, reviewInterview, askAgent,
} from "@/lib/pathpilot.functions";
import { profileSchema, STAGES, type Profile, type Discovery } from "@/lib/pathpilot.schema";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "PathPilot AI — Find your career path" },
      { name: "description", content: "Career paths, a 4-phase roadmap, weekly plans, projects, skill sprints, resume and interview coaching for students." },
      { property: "og:title", content: "PathPilot AI — Find your career path" },
      { property: "og:description", content: "Your personal AI career workspace for students." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const splitList = (s: string) => s.split(",").map((x) => x.trim()).filter(Boolean).slice(0, 15);
const input = "w-full rounded-md border border-input bg-card px-3 py-2 text-sm outline-hidden focus:ring-2 focus:ring-ring";
const btn = "inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60";
const str = (f: FormData, k: string) => String(f.get(k) ?? "");

type Tab = "plan" | "learn" | "build" | "identity" | "agent";
const TABS: { id: Tab; label: string; icon: ReactNode }[] = [
  { id: "plan", label: "Weekly plan", icon: <CalendarCheck className="size-4" /> },
  { id: "learn", label: "Learn", icon: <GraduationCap className="size-4" /> },
  { id: "build", label: "Build", icon: <Hammer className="size-4" /> },
  { id: "identity", label: "Resume & interview", icon: <IdCard className="size-4" /> },
  { id: "agent", label: "Advisor", icon: <MessageCircle className="size-4" /> },
];

function Err({ msg }: { msg: string | null | undefined }) {
  return msg ? <p role="alert" className="text-sm text-destructive">{msg}</p> : null;
}
function Spin({ on, children }: { on: boolean; children: ReactNode }) {
  return <>{on && <Loader2 className="size-4 animate-spin" />}{children}</>;
}
function Card({ title, children }: { title: string; children: ReactNode }) {
  return <div className="rounded-lg border bg-card p-4"><h4 className="font-display font-bold">{title}</h4><div className="mt-2 text-sm">{children}</div></div>;
}
function Bullets({ items }: { items: string[] }) {
  return <ul className="list-disc space-y-1 pl-5">{items.map((s, i) => <li key={i}>{s}</li>)}</ul>;
}

function Index() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [tab, setTab] = useState<Tab>("plan");
  const [formError, setFormError] = useState<string | null>(null);
  const discover = useMutation({ mutationFn: useServerFn(discoverCareers) });
  const d: Discovery | null = discover.data?.data ?? null;
  const target = d?.pathways[0]?.title ?? "";

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const parsed = profileSchema.safeParse({
      name: str(f, "name"), stage: str(f, "stage"), location: str(f, "location"), institution: str(f, "institution"),
      interests: splitList(str(f, "interests")), strengths: splitList(str(f, "strengths")),
      constraints: str(f, "constraints"), dreamGoal: str(f, "dreamGoal"), hoursPerWeek: Number(f.get("hoursPerWeek") ?? 0),
    });
    if (!parsed.success) { setFormError(parsed.error.issues[0]?.message ?? "Please check your answers."); return; }
    setFormError(null); setProfile(parsed.data);
    discover.mutate({ data: parsed.data });
  }

  return (
    <div className="min-h-screen font-sans">
      <header className="bg-hero text-primary-foreground">
        <div className="mx-auto max-w-6xl px-6 pb-20 pt-8">
          <div className="flex items-center gap-2 font-display text-lg font-bold"><Compass className="size-6 text-accent" /> PathPilot AI</div>
          <h1 className="mt-16 max-w-3xl font-display text-5xl font-bold leading-tight md:text-6xl">Chart your career with a <span className="text-accent">clear next step.</span></h1>
          <p className="mt-5 max-w-xl text-lg opacity-80">Career paths, a 4-phase roadmap, weekly plans, projects, skill sprints and interview practice — all in one place.</p>
          <div className="mt-8 flex flex-wrap gap-6 text-sm opacity-80">
            <span className="flex items-center gap-2"><Compass className="size-4" /> 3 tailored paths</span>
            <span className="flex items-center gap-2"><Map className="size-4" /> 4-phase roadmap</span>
            <span className="flex items-center gap-2"><ShieldCheck className="size-4" /> Nothing stored — your answers stay in this tab</span>
          </div>
        </div>
      </header>

      <main className="mx-auto -mt-10 max-w-6xl space-y-16 px-6 pb-24">
        <section className="rounded-xl border bg-card p-6 shadow-lg md:p-8">
          <h2 className="font-display text-2xl font-bold">1. Your profile</h2>
          <form onSubmit={onSubmit} className="mt-6 grid gap-4 md:grid-cols-2">
            <label className="space-y-1 text-sm font-medium">Name<input name="name" maxLength={80} required className={input} /></label>
            <label className="space-y-1 text-sm font-medium">Education stage
              <select name="stage" className={input} defaultValue="Undergraduate">{STAGES.map((o) => <option key={o}>{o}</option>)}</select>
            </label>
            <label className="space-y-1 text-sm font-medium">City / country<input name="location" maxLength={120} placeholder="e.g. Hyderabad, India" className={input} /></label>
            <label className="space-y-1 text-sm font-medium">School or college<input name="institution" maxLength={120} className={input} /></label>
            <label className="space-y-1 text-sm font-medium">Interests (comma separated)<input name="interests" maxLength={600} placeholder="design, data, helping people" className={input} /></label>
            <label className="space-y-1 text-sm font-medium">Strengths & subjects (comma separated)<input name="strengths" maxLength={600} placeholder="maths, writing" className={input} /></label>
            <label className="space-y-1 text-sm font-medium">Constraints or preferences<input name="constraints" maxLength={400} placeholder="e.g. limited budget, want to stay in India" className={input} /></label>
            <label className="space-y-1 text-sm font-medium">Hours per week for learning<input name="hoursPerWeek" type="number" min={1} max={80} defaultValue={8} className={input} /></label>
            <label className="space-y-1 text-sm font-medium md:col-span-2">Dream goal<textarea name="dreamGoal" maxLength={600} rows={3} placeholder="What would you love to be doing in a few years?" className={input} /></label>
            <div className="flex flex-wrap items-center gap-4 md:col-span-2">
              <button disabled={discover.isPending} className={btn}><Spin on={discover.isPending}>Find my career paths</Spin></button>
              <Err msg={formError ?? discover.data?.error ?? (discover.error ? "Something went wrong. Please try again." : null)} />
            </div>
          </form>
        </section>

        {d && (
          <>
            <section>
              <h2 className="font-display text-2xl font-bold">2. Career paths for {profile?.name}</h2>
              <p className="mt-2 max-w-3xl">{d.summary}</p>
              <p className="mt-1 text-sm text-muted-foreground"><b className="text-foreground">Recommended track:</b> {d.recommendedStreamOrTrack}</p>
              <div className="mt-6 grid gap-5 md:grid-cols-3">
                {d.pathways.map((c, i) => (
                  <article key={c.id} className={`flex flex-col rounded-xl border bg-card p-5 ${i === 0 ? "ring-2 ring-accent" : ""}`}>
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{c.category}{i === 0 ? " · Top pick" : ""}</p>
                    <h3 className="mt-1 font-display text-lg font-bold">{c.title}</h3>
                    <p className="mt-1 text-xs text-muted-foreground">{c.streamOrDegree} · {c.indiaSalaryRange}</p>
                    <p className="mt-3 text-sm">{c.fitSummary}</p>
                    <p className="mt-2 text-sm text-muted-foreground"><b className="text-foreground">Outlook:</b> {c.emergingOutlook}</p>
                    <div className="mt-3 text-sm"><b>First steps</b><Bullets items={c.firstThreeSteps} /></div>
                    <p className="mt-3 text-xs text-muted-foreground">Alternative: {c.alternativePathway}</p>
                  </article>
                ))}
              </div>
            </section>

            <section>
              <h2 className="font-display text-2xl font-bold">3. Roadmap: {target}</h2>
              <div className="mt-6 grid gap-5 md:grid-cols-2">
                {d.roadmapPhases.map((p) => (
                  <div key={p.id} className="rounded-xl border bg-card p-5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-accent-foreground"><span className="rounded bg-accent px-2 py-0.5">{p.phaseLabel}</span> <span className="text-muted-foreground">{p.timeframe}</span></p>
                    <h3 className="mt-2 font-display font-bold">{p.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{p.goal}</p>
                    <ul className="mt-3 space-y-2">
                      {p.milestones.map((m) => <li key={m.id} className="text-sm"><b>{m.title}</b> <span className="text-xs text-muted-foreground">· {m.estimatedHours}h · {m.skillTag}</span><br />{m.detail}</li>)}
                    </ul>
                  </div>
                ))}
              </div>
              <h3 className="mt-10 font-display text-xl font-bold">Skill gaps to close</h3>
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                {d.skills.map((s) => (
                  <div key={s.id} className="rounded-lg border bg-card p-4 text-sm">
                    <div className="flex justify-between gap-3"><b className="min-w-0">{s.name}</b><span className="shrink-0 text-muted-foreground">{s.currentLevel}% → {s.targetLevel}%</span></div>
                    <div className="mt-2 h-2 rounded bg-secondary"><div className="h-2 rounded bg-accent" style={{ width: `${Math.min(100, Math.max(0, s.currentLevel))}%` }} /></div>
                    <p className="mt-2 text-muted-foreground">{s.recommendedResource} ({s.resourceProvider}) · Daily: {s.dailyHabit}</p>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}

        <section>
          <h2 className="font-display text-2xl font-bold">4. Your workspace</h2>
          {!profile && <p className="mt-1 text-sm text-muted-foreground">Fill in your profile first to unlock the tools below. The advisor works anytime.</p>}
          <div role="tablist" className="mt-4 flex flex-wrap gap-2">
            {TABS.map((t) => (
              <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium ${tab === t.id ? "bg-primary text-primary-foreground" : "bg-card hover:bg-secondary"}`}>
                {t.icon}{t.label}
              </button>
            ))}
          </div>
          <div className="mt-6">
            {tab === "agent" && <Agent profile={profile} target={target} />}
            {tab !== "agent" && (!profile || !d) && <p className="text-sm text-muted-foreground">Find your career paths above to use this tool.</p>}
            {tab === "plan" && profile && d && <PlanTool profile={profile} d={d} target={target} />}
            {tab === "learn" && profile && d && <LearnTool profile={profile} d={d} target={target} />}
            {tab === "build" && profile && d && <BuildTool profile={profile} d={d} target={target} />}
            {tab === "identity" && profile && d && <IdentityTool profile={profile} target={target} />}
          </div>
        </section>
      </main>
      <footer className="border-t py-8 text-center text-xs text-muted-foreground">PathPilot AI offers guidance, not guarantees. Always check advice with a teacher or mentor.</footer>
    </div>
  );
}

type ToolProps = { profile: Profile; d: Discovery; target: string };

function PlanTool({ profile, d, target }: ToolProps) {
  const m = useMutation({ mutationFn: useServerFn(getWeeklyPlan) });
  const r = m.data?.data;
  function go() {
    m.mutate({ data: {
      profile, targetCareer: target,
      pendingMilestones: d.roadmapPhases.flatMap((p) => p.milestones.map((x) => x.title)).slice(0, 20),
      skills: d.skills.slice(0, 10).map((s) => ({ name: s.name, currentLevel: s.currentLevel, targetLevel: s.targetLevel })),
    } });
  }
  return (
    <div className="space-y-4">
      <button onClick={go} disabled={m.isPending} className={btn}><Spin on={m.isPending}>Plan my week</Spin></button>
      <Err msg={m.data?.error ?? (m.error ? "Something went wrong. Please try again." : null)} />
      {r && (
        <>
          <h3 className="font-display text-xl font-bold">{r.weekTheme}</h3>
          <p className="text-sm">{r.agentBrief}</p>
          <div className="grid gap-3 md:grid-cols-2">{r.proactiveNudges.map((n, i) => <Card key={i} title={n.title}><p className="text-muted-foreground">{n.rationale}</p><p className="mt-2"><b>Try:</b> {n.suggestedAction}</p></Card>)}</div>
          <ul className="divide-y rounded-lg border bg-card">
            {r.tasks.map((t) => <li key={t.id} className="grid grid-cols-[6rem_minmax(0,1fr)] gap-3 p-3 text-sm"><b>{t.day}</b><span className="min-w-0">{t.title} <span className="text-xs text-muted-foreground">· {t.block} · {t.durationMins} min</span><br /><span className="text-muted-foreground">{t.outcome}</span></span></li>)}
          </ul>
        </>
      )}
    </div>
  );
}

function LearnTool({ profile, d, target }: ToolProps) {
  const m = useMutation({ mutationFn: useServerFn(getSkillChallenge) });
  const [skill, setSkill] = useState(d.skills[0]?.name ?? "");
  const r = m.data?.data;
  function go(e: FormEvent) {
    e.preventDefault();
    const s = d.skills.find((x) => x.name === skill);
    m.mutate({ data: { profile, targetCareer: target, skillName: skill, currentLevel: Math.round(s?.currentLevel ?? 30), targetLevel: Math.round(s?.targetLevel ?? 80) } });
  }
  return (
    <div className="space-y-4">
      <form onSubmit={go} className="flex flex-wrap items-end gap-3">
        <label className="min-w-60 space-y-1 text-sm font-medium">Skill to practise
          <input list="skills" value={skill} onChange={(e) => setSkill(e.target.value)} maxLength={80} className={input} />
          <datalist id="skills">{d.skills.map((s) => <option key={s.id} value={s.name} />)}</datalist>
        </label>
        <button disabled={m.isPending || !skill.trim()} className={btn}><Spin on={m.isPending}>Give me a 45-min sprint</Spin></button>
      </form>
      <Err msg={m.data?.error ?? (m.error ? "Something went wrong. Please try again." : null)} />
      {r && (
        <div className="grid gap-3 md:grid-cols-2">
          <Card title={`${r.title} · ${r.durationMinutes} min`}><p>{r.objective}</p><p className="mt-2 text-muted-foreground">{r.scenario}</p></Card>
          <Card title="Steps"><Bullets items={r.steps} /><p className="mt-2 text-muted-foreground"><b className="text-foreground">Hint:</b> {r.starterHint}</p></Card>
          <Card title="Check yourself"><Bullets items={r.rubric} /></Card>
        </div>
      )}
    </div>
  );
}

function BuildTool({ profile, d, target }: ToolProps) {
  const m = useMutation({ mutationFn: useServerFn(getProjectBlueprint) });
  const r = m.data?.data;
  function go(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const diff = str(f, "difficulty");
    m.mutate({ data: { profile, targetCareer: target, focusSkill: str(f, "focusSkill"), domainTheme: str(f, "domainTheme"),
      difficulty: diff === "Beginner" || diff === "Advanced" ? diff : "Intermediate" } });
  }
  return (
    <div className="space-y-4">
      <form onSubmit={go} className="grid gap-3 md:grid-cols-4 md:items-end">
        <label className="space-y-1 text-sm font-medium">Focus skill<input name="focusSkill" defaultValue={d.skills[0]?.name ?? ""} maxLength={80} className={input} /></label>
        <label className="space-y-1 text-sm font-medium">Problem area<input name="domainTheme" placeholder="e.g. campus life, local farmers" maxLength={120} className={input} /></label>
        <label className="space-y-1 text-sm font-medium">Difficulty<select name="difficulty" defaultValue="Intermediate" className={input}><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></label>
        <button disabled={m.isPending} className={btn}><Spin on={m.isPending}>Design a project</Spin></button>
      </form>
      <Err msg={m.data?.error ?? (m.error ? "Something went wrong. Please try again." : null)} />
      {r && (
        <>
          <h3 className="font-display text-xl font-bold">{r.title}</h3>
          <p className="text-sm text-muted-foreground">{r.tagline} · {r.difficulty} · {r.estimatedWeeks} weeks</p>
          <p className="text-sm">{r.problemStatement}</p>
          <div className="grid gap-3 md:grid-cols-2">
            <Card title="Tech stack"><p>{r.techStack.join(" · ")}</p></Card>
            <Card title="Architecture"><Bullets items={r.architectureSteps} /></Card>
            <Card title="Build plan"><Bullets items={r.weeklyMilestones.map((w) => `${w.week}: ${w.deliverable}`)} /></Card>
            <Card title="README outline"><Bullets items={r.githubReadmeSections} /></Card>
            <Card title="Open-source ideas"><Bullets items={r.openSourceIdeas} /></Card>
          </div>
        </>
      )}
    </div>
  );
}

function IdentityTool({ profile, target }: { profile: Profile; target: string }) {
  const resume = useMutation({ mutationFn: useServerFn(optimizeResume) });
  const interview = useMutation({ mutationFn: useServerFn(reviewInterview) });
  const rr = resume.data?.data;
  const ir = interview.data?.data;
  const [question, setQuestion] = useState("Tell me about a project you're proud of.");
  return (
    <div className="grid gap-8 md:grid-cols-2">
      <div className="space-y-3">
        <h3 className="font-display text-xl font-bold">Resume & LinkedIn</h3>
        <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget);
          resume.mutate({ data: { profile, targetCareer: target, targetRole: str(f, "targetRole"), draftText: str(f, "draftText") } }); }}>
          <label className="block space-y-1 text-sm font-medium">Target role<input name="targetRole" defaultValue={target} maxLength={120} className={input} /></label>
          <label className="block space-y-1 text-sm font-medium">Your draft bullets (optional)<textarea name="draftText" rows={5} maxLength={4000} className={input} /></label>
          <button disabled={resume.isPending} className={btn}><Spin on={resume.isPending}>Improve my resume</Spin></button>
        </form>
        <Err msg={resume.data?.error ?? (resume.error ? "Something went wrong. Please try again." : null)} />
        {rr && (
          <div className="space-y-3">
            <Card title="Headline"><p>{rr.linkedinHeadline}</p></Card>
            <Card title="About"><p>{rr.linkedinBio}</p></Card>
            <Card title="Resume bullets"><Bullets items={rr.optimizedBullets} /></Card>
            <Card title="Recruiter tips"><Bullets items={rr.recruiterTips} /></Card>
          </div>
        )}
      </div>
      <div className="space-y-3">
        <h3 className="font-display text-xl font-bold">Mock interview</h3>
        <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget);
          interview.mutate({ data: { profile, targetCareer: target, targetRole: target, question, answer: str(f, "answer") } }); }}>
          <label className="block space-y-1 text-sm font-medium">Question<input value={question} onChange={(e) => setQuestion(e.target.value)} maxLength={600} className={input} /></label>
          <label className="block space-y-1 text-sm font-medium">Your answer<textarea name="answer" rows={5} maxLength={4000} required className={input} /></label>
          <button disabled={interview.isPending} className={btn}><Spin on={interview.isPending}>Review my answer</Spin></button>
        </form>
        <Err msg={interview.data?.error ?? (interview.error ? "Something went wrong. Please try again." : null)} />
        {ir && (
          <div className="space-y-3">
            <Card title={`${ir.ratingOutOf5}/5 · ${ir.verdictLabel}`}><b>Strengths</b><Bullets items={ir.strengths} /><b className="mt-2 block">Improve</b><Bullets items={ir.improvements} /></Card>
            <Card title="A stronger answer"><p className="whitespace-pre-wrap">{ir.improvedAnswer}</p></Card>
            <button onClick={() => setQuestion(ir.nextQuestion)} className="text-left text-sm font-semibold text-primary underline-offset-4 hover:underline">Practise next: {ir.nextQuestion} →</button>
          </div>
        )}
      </div>
    </div>
  );
}

type Msg = { role: "user" | "assistant"; content: string };
function Agent({ profile, target }: { profile: Profile | null; target: string }) {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const ask = useMutation({ mutationFn: useServerFn(askAgent) });

  function send(e: FormEvent) {
    e.preventDefault();
    const message = text.trim().slice(0, 2000);
    if (!message || ask.isPending) return;
    const history = msgs.slice(-12);
    setMsgs([...msgs, { role: "user", content: message }]);
    setText("");
    ask.mutate({ data: { profile, targetCareer: target, history, message } }, {
      onSuccess: (r) => setMsgs((m) => [...m, { role: "assistant", content: r.reply ?? r.error ?? "No reply." }]),
      onError: () => setMsgs((m) => [...m, { role: "assistant", content: "Something went wrong. Please try again." }]),
    });
  }

  return (
    <div className="rounded-xl border bg-card p-6">
      <p className="text-sm text-muted-foreground">{profile ? "The advisor knows your profile and top career path." : "Fill in your profile above for more personal answers."}</p>
      <div className="mt-4 max-h-[28rem] space-y-3 overflow-y-auto">
        {msgs.map((m, i) => <div key={i} className={`max-w-[85%] whitespace-pre-wrap rounded-lg px-4 py-2.5 text-sm ${m.role === "user" ? "ml-auto bg-primary text-primary-foreground" : "bg-secondary"}`}>{m.content}</div>)}
        {ask.isPending && <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin" /> Thinking…</p>}
      </div>
      <form onSubmit={send} className="mt-4 flex gap-2">
        <input aria-label="Your question" value={text} onChange={(e) => setText(e.target.value)} maxLength={2000} placeholder="e.g. Which skill should I learn first?" className={input} />
        <button disabled={ask.isPending || !text.trim()} aria-label="Send" className="shrink-0 rounded-md bg-accent px-4 text-accent-foreground disabled:opacity-60"><Send className="size-4" /></button>
      </form>
    </div>
  );
}
