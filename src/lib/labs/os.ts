/** CPU scheduling simulators (non-preemptive FCFS/SJF/Priority and preemptive Round Robin). */

export type SchedAlgo = "fcfs" | "sjf" | "priority" | "rr";

export interface ProcessSpec {
  id: string;
  name: string;
  arrival: number;
  burst: number;
  /** Lower number = higher priority (1 is highest). */
  priority: number;
}

export interface Segment {
  id: string;
  name: string;
  start: number;
  end: number;
}

export interface ScheduleResult {
  segments: Segment[];
  completion: Record<string, number>;
  waiting: Record<string, number>;
  turnaround: Record<string, number>;
  avgWaiting: number;
  avgTurnaround: number;
  totalTime: number;
  order: string[];
}

export function schedule(processes: ProcessSpec[], algo: SchedAlgo, quantum = 2): ScheduleResult {
  const procs = processes
    .filter((p) => p.burst > 0 && p.arrival >= 0)
    .map((p, i) => ({ ...p, index: i, remaining: p.burst, start: -1, completion: -1 }));
  const completion: Record<string, number> = {};
  const waiting: Record<string, number> = {};
  const turnaround: Record<string, number> = {};
  const segments: Segment[] = [];
  const order: string[] = [];
  if (procs.length === 0) {
    return { segments, completion, waiting, turnaround, avgWaiting: 0, avgTurnaround: 0, totalTime: 0, order };
  }

  let time = 0;
  let done = 0;
  const totalBurst = procs.reduce((sum, p) => sum + p.burst, 0);
  const guard = totalBurst * 4 + 1000;

  if (algo === "rr") {
    const q = Math.max(1, Math.floor(quantum));
    const ready: typeof procs = [];
    const pending = [...procs].sort((a, b) => a.arrival - b.arrival || a.index - b.index);
    let cursor = 0;
    const enqueueArrivals = (upTo: number) => {
      while (cursor < pending.length && pending[cursor].arrival <= upTo) ready.push(pending[cursor++]);
    };
    enqueueArrivals(time);
    let steps = 0;
    while (done < procs.length && steps++ < guard) {
      if (ready.length === 0) {
        const next = pending[cursor];
        if (!next) break;
        time = Math.max(time, next.arrival);
        enqueueArrivals(time);
        if (ready.length === 0) continue;
      }
      const p = ready.shift()!;
      const start = time;
      const run = Math.min(q, p.remaining);
      time += run;
      segments.push({ id: p.id, name: p.name, start, end: time });
      if (p.start === -1) p.start = start;
      if (order[order.length - 1] !== p.id) order.push(p.id);
      p.remaining -= run;
      // Processes that arrived during this slice enter the queue before the
      // running process is re-queued — the usual textbook Round Robin rule.
      enqueueArrivals(time);
      if (p.remaining > 0) {
        ready.push(p);
      } else {
        done++;
        p.completion = time;
        completion[p.id] = p.completion;
        turnaround[p.id] = p.completion - p.arrival;
        waiting[p.id] = turnaround[p.id] - p.burst;
      }
    }
  } else {
    const pending = [...procs];
    while (pending.length) {
      const available = pending.filter((p) => p.arrival <= time);
      if (available.length === 0) {
        time = Math.min(...pending.map((p) => p.arrival));
        continue;
      }
      available.sort((a, b) => {
        if (algo === "sjf") return a.burst - b.burst || a.arrival - b.arrival || a.index - b.index;
        if (algo === "priority") return a.priority - b.priority || a.arrival - b.arrival || a.index - b.index;
        return a.arrival - b.arrival || a.index - b.index;
      });
      const p = available[0];
      pending.splice(pending.indexOf(p), 1);
      const start = time;
      time = start + p.burst;
      segments.push({ id: p.id, name: p.name, start, end: time });
      order.push(p.id);
      p.start = start;
      p.completion = time;
      completion[p.id] = time;
      turnaround[p.id] = time - p.arrival;
      waiting[p.id] = turnaround[p.id] - p.burst;
    }
  }

  const count = Object.keys(completion).length || 1;
  const totalWaiting = Object.values(waiting).reduce((s, v) => s + v, 0);
  const totalTurnaround = Object.values(turnaround).reduce((s, v) => s + v, 0);
  const totalTime = segments.reduce((max, s) => Math.max(max, s.end), 0);
  return {
    segments,
    completion,
    waiting,
    turnaround,
    avgWaiting: totalWaiting / count,
    avgTurnaround: totalTurnaround / count,
    totalTime,
    order,
  };
}

export const SAMPLE_PROCESSES: ProcessSpec[] = [
  { id: "p1", name: "P1", arrival: 0, burst: 5, priority: 2 },
  { id: "p2", name: "P2", arrival: 1, burst: 3, priority: 1 },
  { id: "p3", name: "P3", arrival: 2, burst: 8, priority: 4 },
  { id: "p4", name: "P4", arrival: 3, burst: 2, priority: 3 },
];
