import { createServerFn } from "@tanstack/react-start";
import type { PlanInput } from "./plan.server";

export const createPlan = createServerFn({ method: "POST" })
  .inputValidator((d: PlanInput) => ({
    goal: String(d.goal).slice(0, 80),
    level: String(d.level).slice(0, 40),
    days: Math.min(7, Math.max(1, Number(d.days) || 3)),
    minutes: Math.min(180, Math.max(10, Number(d.minutes) || 45)),
    equipment: String(d.equipment).slice(0, 80),
    notes: String(d.notes ?? "").slice(0, 500),
  }))
  .handler(async ({ data }) => {
    const { generatePlan } = await import("./plan.server");
    try {
      return { plan: await generatePlan(data), error: null as string | null };
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Something went wrong.";
      return { plan: "", error: msg };
    }
  });
