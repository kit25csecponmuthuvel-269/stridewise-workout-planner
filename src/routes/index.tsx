import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { createPlan } from "@/lib/plan.functions";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ForgeFit — AI Workout Plan Generator" },
      { name: "description", content: "Tell us your goal, level and equipment. Get a personalized weekly workout plan in seconds." },
      { property: "og:title", content: "ForgeFit — AI Workout Plan Generator" },
      { property: "og:description", content: "Personalized weekly workout plans, built by AI in seconds." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const goals = ["Build muscle", "Lose fat", "Get stronger", "Improve endurance", "General fitness"];
const levels = ["Beginner", "Intermediate", "Advanced"];
const equipments = ["Full gym", "Dumbbells only", "Bodyweight only", "Resistance bands"];

function Chips({ options, value, onChange }: { options: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o}
          type="button"
          onClick={() => onChange(o)}
          className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
            value === o ? "border-primary bg-primary text-primary-foreground" : "border-border text-foreground hover:border-primary"
          }`}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">{children}</p>;
}

function Index() {
  const [goal, setGoal] = useState<string>("Build muscle");
  const [level, setLevel] = useState<string>("Beginner");
  const [equipment, setEquipment] = useState<string>("Full gym");
  const [days, setDays] = useState(4);
  const [minutes, setMinutes] = useState(45);
  const [notes, setNotes] = useState("");
  const [plan, setPlan] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setPlan("");
    try {
      const res = await createPlan({ data: { goal, level, equipment, days, minutes, notes } });
      if (res.error) setError(res.error);
      else setPlan(res.plan);
    } catch {
      setError("Couldn't generate your plan. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-5 py-12 md:py-20">
      <header className="mb-12 max-w-3xl">
        <p className="mb-4 text-sm font-semibold uppercase tracking-[0.3em] text-primary">ForgeFit · AI Coach</p>
        <h1 className="font-display text-6xl leading-[0.9] md:text-8xl">Your plan.<br />Built in seconds.</h1>
        <p className="mt-5 text-lg text-muted-foreground">Pick your goal, level and gear. Our AI coach writes a personalized weekly program.</p>
      </header>

      <div className="grid gap-8 lg:grid-cols-[400px_1fr]">
        <form onSubmit={submit} className="space-y-7 self-start rounded-2xl border border-border bg-card p-6">
          <div><Label>Goal</Label><Chips options={goals} value={goal} onChange={setGoal} /></div>
          <div><Label>Level</Label><Chips options={levels} value={level} onChange={setLevel} /></div>
          <div><Label>Equipment</Label><Chips options={equipments} value={equipment} onChange={setEquipment} /></div>
          <div>
            <Label>Days per week: <span className="text-primary">{days}</span></Label>
            <input type="range" min={1} max={7} value={days} onChange={(e) => setDays(+e.target.value)} className="w-full accent-primary" />
          </div>
          <div>
            <Label>Minutes per session: <span className="text-primary">{minutes}</span></Label>
            <input type="range" min={15} max={120} step={5} value={minutes} onChange={(e) => setMinutes(+e.target.value)} className="w-full accent-primary" />
          </div>
          <div>
            <Label>Injuries or notes</Label>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} placeholder="e.g. bad left knee, want to focus on glutes"
              className="w-full rounded-lg border border-input bg-background p-3 text-sm outline-none focus:border-primary" />
          </div>
          <button disabled={loading} className="w-full rounded-xl bg-primary py-4 font-display text-2xl tracking-wide text-primary-foreground transition-transform hover:scale-[1.02] disabled:opacity-60">
            {loading ? "Building your plan…" : "Generate my plan"}
          </button>
        </form>

        <section className="min-h-[400px] rounded-2xl border border-border bg-card p-6 md:p-8">
          {error && <p className="text-destructive">{error}</p>}
          {loading && <p className="animate-pulse text-muted-foreground">Your AI coach is designing your week…</p>}
          {!loading && !plan && !error && (
            <div className="flex h-full min-h-[340px] items-center justify-center text-center">
              <p className="font-display text-4xl text-muted-foreground">Your workout plan<br />will appear here</p>
            </div>
          )}
          {plan && (
            <article className="plan overflow-x-auto">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{plan}</ReactMarkdown>
            </article>
          )}
        </section>
      </div>
    </main>
  );
}
