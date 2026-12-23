/**
 * Relational database lab — a fixed synthetic teaching dataset plus a handful
 * of real relational operations implemented over plain arrays. The SQL shown
 * beside each result is the exact query the JS simulation mirrors.
 */

export interface Table {
  name: string;
  columns: string[];
  rows: (string | number)[][];
}

export type DemoQueryId = "students" | "second-year" | "join" | "counts" | "above-average";

export const DEMO_QUERIES: { id: DemoQueryId; label: string; sql: string; idea: string }[] = [
  {
    id: "students",
    label: "SELECT · all students",
    sql: "SELECT id, name, year, cgpa FROM students ORDER BY id;",
    idea: "A base relation: each row is one student and each column is one atomic attribute.",
  },
  {
    id: "second-year",
    label: "WHERE · filter rows",
    sql: "SELECT name, cgpa FROM students WHERE year = 2 ORDER BY cgpa DESC;",
    idea: "Selection (σ) keeps only rows that satisfy a predicate — it never adds or removes columns.",
  },
  {
    id: "join",
    label: "JOIN · combine relations",
    sql: "SELECT s.name, c.title, e.grade FROM enrollments e JOIN students s ON s.id = e.student_id JOIN courses c ON c.id = e.course_id ORDER BY s.name, c.title;",
    idea: "A join follows matching keys across relations so you can read facts that were normalised apart.",
  },
  {
    id: "counts",
    label: "GROUP BY · aggregate",
    sql: "SELECT c.title, COUNT(*) AS students, ROUND(AVG(e.grade), 1) AS avg_grade FROM enrollments e JOIN courses c ON c.id = e.course_id GROUP BY c.title ORDER BY students DESC, c.title;",
    idea: "Grouping collapses each set of matching rows into one summary row using an aggregate function.",
  },
  {
    id: "above-average",
    label: "HAVING · filter groups",
    sql: "SELECT c.title, AVG(e.grade) AS avg_grade FROM enrollments e JOIN courses c ON c.id = e.course_id GROUP BY c.title HAVING AVG(e.grade) > 80 ORDER BY avg_grade DESC;",
    idea: "WHERE filters rows before grouping; HAVING filters the groups afterwards.",
  },
];

export const demoTables: Record<"students" | "courses" | "enrollments", Table> = {
  students: {
    name: "students",
    columns: ["id", "name", "year", "cgpa"],
    rows: [
      [1, "Aarav (sample)", 2, 8.6],
      [2, "Bhavya (sample)", 2, 9.1],
      [3, "Charan (sample)", 3, 8.2],
      [4, "Divya (sample)", 1, 8.9],
      [5, "Eshan (sample)", 2, 7.8],
      [6, "Farah (sample)", 3, 9.4],
    ],
  },
  courses: {
    name: "courses",
    columns: ["id", "title", "credits"],
    rows: [
      [10, "Data Structures", 4],
      [11, "DBMS", 3],
      [12, "Operating Systems", 4],
    ],
  },
  enrollments: {
    name: "enrollments",
    columns: ["student_id", "course_id", "grade"],
    rows: [
      [1, 10, 82],
      [1, 11, 75],
      [2, 10, 93],
      [2, 11, 88],
      [3, 10, 78],
      [3, 11, 91],
      [3, 12, 84],
      [4, 10, 86],
      [5, 11, 69],
      [6, 10, 95],
      [6, 12, 90],
    ],
  },
};

export function selectWhere(
  rows: (string | number)[][],
  columnIndex: number,
  predicate: (value: string | number) => boolean,
): (string | number)[][] {
  return rows.filter((row) => predicate(row[columnIndex]));
}

export function innerJoin(
  left: { rows: (string | number)[][]; keyIndex: number },
  right: { rows: (string | number)[][]; keyIndex: number },
  combine: (leftRow: (string | number)[], rightRow: (string | number)[]) => (string | number)[],
): (string | number)[][] {
  const out: (string | number)[][] = [];
  for (const l of left.rows) {
    for (const r of right.rows) {
      if (l[left.keyIndex] === r[right.keyIndex]) out.push(combine(l, r));
    }
  }
  return out;
}

export interface GroupSummary {
  group: string | number;
  count: number;
  total: number;
  average: number;
}

export function groupAggregate(rows: (string | number)[][], groupIndex: number, valueIndex: number): GroupSummary[] {
  const map = new Map<string | number, { count: number; total: number }>();
  for (const row of rows) {
    const key = row[groupIndex];
    const value = Number(row[valueIndex]);
    const current = map.get(key) ?? { count: 0, total: 0 };
    current.count += 1;
    current.total += value;
    map.set(key, current);
  }
  return [...map.entries()].map(([group, { count, total }]) => ({
    group,
    count,
    total,
    average: Math.round((total / count) * 100) / 100,
  }));
}

export interface DemoResult {
  columns: string[];
  rows: (string | number)[][];
  note: string;
}

export function runDemoQuery(id: DemoQueryId): DemoResult {
  const students = demoTables.students;
  const courses = demoTables.courses;
  const enrollments = demoTables.enrollments;

  if (id === "students") {
    return {
      columns: ["id", "name", "year", "cgpa"],
      rows: students.rows.map((r) => [...r]),
      note: `${students.rows.length} rows returned.`,
    };
  }

  if (id === "second-year") {
    const rows = selectWhere(students.rows, 2, (v) => v === 2)
      .map((r) => [r[1], r[3]])
      .sort((a, b) => Number(b[1]) - Number(a[1]));
    return { columns: ["name", "cgpa"], rows, note: `${rows.length} of ${students.rows.length} rows passed WHERE year = 2.` };
  }

  if (id === "join") {
    const enrolled = innerJoin(
      { rows: enrollments.rows, keyIndex: 0 },
      { rows: students.rows, keyIndex: 0 },
      (e, s) => [s[1], e[1], e[2]],
    );
    const withCourse = innerJoin(
      { rows: enrolled, keyIndex: 1 },
      { rows: courses.rows, keyIndex: 0 },
      (row, c) => [row[0], c[1], row[2]],
    ).sort((a, b) => String(a[0]).localeCompare(String(b[0])) || String(a[1]).localeCompare(String(b[1])));
    return {
      columns: ["name", "course", "grade"],
      rows: withCourse,
      note: `Join matched ${withCourse.length} enrollment rows across three relations.`,
    };
  }

  const byCourse = groupAggregate(enrollments.rows, 1, 2)
    .map((g) => {
      const course = courses.rows.find((c) => c[0] === g.group);
      return { title: String(course?.[1] ?? "Unknown"), ...g };
    })
    .sort((a, b) => b.count - a.count || a.title.localeCompare(b.title));

  if (id === "counts") {
    return {
      columns: ["course", "students", "avg_grade"],
      rows: byCourse.map((g) => [g.title, g.count, Math.round(g.average * 10) / 10]),
      note: `${byCourse.length} groups after GROUP BY.`,
    };
  }

  const above = byCourse
    .filter((g) => g.average > 80)
    .sort((a, b) => b.average - a.average);
  return {
    columns: ["course", "avg_grade"],
    rows: above.map((g) => [g.title, g.average]),
    note: `${above.length} group(s) survived HAVING AVG(grade) > 80.`,
  };
}

export const NORMAL_FORMS = [
  { form: "1NF", rule: "Every column holds one atomic value and there are no repeating groups.", example: "Split a multi-valued “courses” column into one enrollment row per course." },
  { form: "2NF", rule: "In 1NF and every non-key attribute depends on the whole primary key.", example: "In enrollments(student_id, course_id, grade), grade depends on both keys — not just one." },
  { form: "3NF", rule: "In 2NF and no non-key attribute depends transitively on another non-key attribute.", example: "Store a course's title and credits in courses, not repeated in every enrollment row." },
] as const;
