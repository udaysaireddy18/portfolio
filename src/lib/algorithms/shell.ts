/** The simulated machine's file system and shell. Everything is plain data; nothing reaches the real computer. */
export type FS = { [name: string]: string | FS };
export interface Sys { fs: FS; cwd: string[]; procs: { pid: number; name: string; state: "running" | "ready" | "blocked"; mem: number }[]; next: number }
export const initialSys = (): Sys => ({
  cwd: ["home", "guest"], next: 6,
  fs: { home: { guest: { "readme.txt": "Welcome to the Matrix OS browser edition.\nThis is a simulation inspired by Uday's C++ project.\nTry: ls, tree, ps, run editor, kill 3", notes: { "scheduling.txt": "Round robin trades throughput for responsiveness." } } }, etc: { "version": "matrix-web 1.0 (educational)" }, tmp: {} },
  procs: [{ pid: 1, name: "init", state: "running", mem: 24 }, { pid: 2, name: "scheduler", state: "ready", mem: 16 }, { pid: 3, name: "shell", state: "ready", mem: 32 }, { pid: 4, name: "fsd", state: "blocked", mem: 20 }, { pid: 5, name: "clock", state: "blocked", mem: 8 }],
});
export const shellCommands = ["help", "ls", "cd", "pwd", "cat", "mkdir", "touch", "echo", "rm", "tree", "ps", "run", "kill", "free", "uname", "date", "clear"];
const clone = (s: Sys): Sys => structuredClone(s);
export function resolve(cwd: string[], p: string): string[] { const out = p.startsWith("/") ? [] : [...cwd]; for (const s of p.split("/")) { if (!s || s === ".") continue; if (s === "..") out.pop(); else if (s === "~") out.splice(0, out.length, "home", "guest"); else out.push(s); } return out; }
export function lookup(fs: FS, path: string[]): string | FS | undefined { let n: string | FS | undefined = fs; for (const s of path) { if (typeof n !== "object" || !Object.hasOwn(n, s)) return undefined; n = n[s]; } return n; }
export function runShell(prev: Sys, line: string): { sys: Sys; out: string; clear?: boolean } {
  const sys = clone(prev), [cmd = "", ...args] = line.trim().match(/"[^"]*"|\S+/g)?.map((s) => s.replace(/^"|"$/g, "")) ?? [], arg = args[0];
  const ok = (out = "") => ({ sys, out }), bad = (out: string) => ({ sys: prev, out });
  const parent = (p: string) => { const full = resolve(sys.cwd, p), name = full.pop(), dir = lookup(sys.fs, full); return { name, dir: typeof dir === "object" ? dir : null }; };
  const valid = (n?: string) => !!n && /^[\w.-]{1,40}$/.test(n) && n !== "__proto__";
  switch (cmd) {
    case "": return ok(); case "clear": return { sys, out: "", clear: true };
    case "help": return ok(`Commands: ${shellCommands.join(", ")}\nWrite a file with: echo hello > note.txt`);
    case "pwd": return ok("/" + sys.cwd.join("/")); case "uname": return ok("matrix-web 1.0 (educational simulation)"); case "date": return ok(new Date().toString());
    case "ls": { const n = lookup(sys.fs, resolve(sys.cwd, arg ?? ".")); if (n === undefined) return bad(`ls: ${arg}: not found`); return ok(typeof n === "string" ? arg! : Object.keys(n).sort().map((k) => (typeof n[k] === "object" ? k + "/" : k)).join("  ") || "(empty)"); }
    case "cd": { const p = resolve(sys.cwd, arg ?? "~"), n = lookup(sys.fs, p); if (typeof n !== "object") return bad(`cd: ${arg}: ${n === undefined ? "not found" : "not a folder"}`); sys.cwd = p; return ok(); }
    case "cat": { if (!arg) return bad("cat: name a file"); const n = lookup(sys.fs, resolve(sys.cwd, arg)); return typeof n === "string" ? ok(n) : bad(`cat: ${arg}: ${n ? "is a folder" : "not found"}`); }
    case "mkdir": case "touch": { if (!arg) return bad(`${cmd}: name is missing`); const { name, dir } = parent(arg); if (!dir || !valid(name)) return bad(`${cmd}: cannot create ${arg}`); if (Object.hasOwn(dir, name!)) return cmd === "touch" ? ok() : bad(`mkdir: ${arg} already exists`); dir[name!] = cmd === "mkdir" ? {} : ""; return ok(); }
    case "echo": { const i = args.findIndex((a) => a === ">" || a === ">>"); if (i < 0) return ok(args.join(" ")); const { name, dir } = parent(args[i + 1] ?? ""), text = args.slice(0, i).join(" "); if (!dir || !valid(name) || typeof dir[name!] === "object") return bad("echo: cannot write there"); if (text.length > 2000) return bad("echo: text is too long"); dir[name!] = args[i] === ">>" && dir[name!] ? `${dir[name!]}\n${text}` : text; return ok(); }
    case "rm": { const p = args.find((a) => !a.startsWith("-")); if (!p) return bad("rm: name is missing"); const { name, dir } = parent(p); if (!dir || !name || !Object.hasOwn(dir, name)) return bad(`rm: ${p}: not found`); if (typeof dir[name] === "object" && !args.includes("-r")) return bad(`rm: ${p} is a folder, use rm -r`); const target = resolve(sys.cwd, p); if (target.every((s, i) => sys.cwd[i] === s)) return bad("rm: that folder is in use"); delete dir[name]; return ok(); }
    case "tree": { const go = (n: FS, pad: string): string => Object.keys(n).sort().map((k, i, a) => { const l = i === a.length - 1, c = n[k]; return `${pad}${l ? "└─ " : "├─ "}${k}${typeof c === "object" ? "/\n" + go(c, pad + (l ? "   " : "│  ")) : "\n"}`; }).join(""); const n = lookup(sys.fs, resolve(sys.cwd, arg ?? ".")); return typeof n === "object" ? ok("./\n" + go(n, "").trimEnd()) : bad(`tree: ${arg}: not a folder`); }
    case "ps": return ok("PID  STATE    MEM  NAME\n" + sys.procs.map((p) => `${String(p.pid).padEnd(4)} ${p.state.padEnd(8)} ${String(p.mem).padEnd(4)} ${p.name}`).join("\n"));
    case "run": { if (!valid(arg)) return bad("run: give the program a simple name"); if (sys.procs.length >= 14) return bad("run: the process table is full"); const p = { pid: sys.next++, name: arg!, state: "ready" as const, mem: 8 + ((arg!.length * 7) % 40) }; sys.procs.push(p); return ok(`Started ${arg} with PID ${p.pid} (simulated)`); }
    case "kill": { const i = sys.procs.findIndex((p) => p.pid === Number(arg)); if (i < 0) return bad(`kill: no process ${arg ?? ""}`); if (sys.procs[i].pid === 1) return bad("kill: init keeps the system alive"); const [p] = sys.procs.splice(i, 1); return ok(`Stopped ${p.name}`); }
    case "free": { const u = sys.procs.reduce((s, p) => s + p.mem, 0); return ok(`Total 256 MB, used ${u} MB, free ${256 - u} MB (simulated)`); }
    default: return bad(`${cmd}: command not found. Type help.`);
  }
}
