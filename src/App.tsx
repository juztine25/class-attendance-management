import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { hasDuplicateSession } from "./attendance";

type Page = "dashboard" | "create" | "records" | "students" | "attendance" | "details";
type Status = "" | "present" | "absent" | "excused";
type Year = "1st Year" | "2nd Year" | "3rd Year" | "4th Year";

type Student = {
  id: string;
  studentId: string;
  name: string;
  program: string;
  year: Year;
  block: string;
};

type SessionDraft = {
  instructor: string;
  code: string;
  subject: string;
  program: string;
  year: Year | "";
  block: string;
  date: string;
};

type AttendanceRecord = SessionDraft & {
  id: string;
  createdAt: number;
  attendance: { studentId: string; status: Exclude<Status, ""> }[];
};

const PROGRAMS = ["BS Computer Science", "BS Information Technology", "BS Information Systems"];
const YEARS: Year[] = ["1st Year", "2nd Year", "3rd Year", "4th Year"];
const BLOCKS = ["Block A", "Block B", "Block C", "Block D"];
const today = () => new Date().toISOString().slice(0, 10);

const seedStudents: Student[] = [
  {
    id: "s1",
    studentId: "2023-001",
    name: "Justine Baguatua",
    program: "BS Computer Science",
    year: "3rd Year",
    block: "Block D",
  },
  {
    id: "s2",
    studentId: "2023-014",
    name: "Alyssa Mendoza",
    program: "BS Computer Science",
    year: "3rd Year",
    block: "Block D",
  },
  {
    id: "s3",
    studentId: "2023-022",
    name: "Carlo Reyes",
    program: "BS Computer Science",
    year: "3rd Year",
    block: "Block D",
  },
  {
    id: "s4",
    studentId: "2023-031",
    name: "Denise Santos",
    program: "BS Computer Science",
    year: "3rd Year",
    block: "Block D",
  },
  {
    id: "s5",
    studentId: "2023-045",
    name: "Miguel Torres",
    program: "BS Computer Science",
    year: "3rd Year",
    block: "Block D",
  },
  {
    id: "s6",
    studentId: "2024-003",
    name: "Beatrice Lim",
    program: "BS Information Technology",
    year: "2nd Year",
    block: "Block B",
  },
  {
    id: "s7",
    studentId: "2024-011",
    name: "Elijah Garcia",
    program: "BS Information Technology",
    year: "2nd Year",
    block: "Block B",
  },
  {
    id: "s8",
    studentId: "2025-006",
    name: "Hannah Flores",
    program: "BS Computer Science",
    year: "1st Year",
    block: "Block A",
  },
  {
    id: "s9",
    studentId: "2025-017",
    name: "Nathan Cruz",
    program: "BS Computer Science",
    year: "1st Year",
    block: "Block A",
  },
  {
    id: "s10",
    studentId: "2022-008",
    name: "Sofia Villanueva",
    program: "BS Information Systems",
    year: "4th Year",
    block: "Block C",
  },
];

const seedRecords: AttendanceRecord[] = [
  {
    id: "r1",
    instructor: "Prof. Maria Santos",
    code: "CS 300",
    subject: "Data Structures and Algorithms",
    program: "BS Computer Science",
    year: "3rd Year",
    block: "Block D",
    date: today(),
    createdAt: Date.now() - 86400000,
    attendance: [
      { studentId: "s1", status: "present" },
      { studentId: "s2", status: "present" },
      { studentId: "s3", status: "absent" },
      { studentId: "s4", status: "present" },
      { studentId: "s5", status: "excused" },
    ],
  },
];

const emptyDraft = (): SessionDraft => ({
  instructor: "",
  code: "",
  subject: "",
  program: "BS Computer Science",
  year: "",
  block: "",
  date: today(),
});

function useStoredState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);
  return [value, setValue] as const;
}

function Icon({ name, size = 20 }: { name: string; size?: number }) {
  const paths: Record<string, ReactNode> = {
    plus: (
      <>
        <path d="M12 5v14M5 12h14" />
      </>
    ),
    arrow: (
      <>
        <path d="M5 12h14M13 6l6 6-6 6" />
      </>
    ),
    back: (
      <>
        <path d="M19 12H5M11 18l-6-6 6-6" />
      </>
    ),
    calendar: (
      <>
        <path d="M7 3v3m10-3v3M4 9h16M5 5h14a1 1 0 011 1v14H4V6a1 1 0 011-1z" />
      </>
    ),
    users: (
      <>
        <path d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM22 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
      </>
    ),
    moon: <path d="M21 12.8A9 9 0 1111.2 3 7 7 0 0021 12.8z" />,
    sun: (
      <>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3l1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3l1.42-1.42" />
      </>
    ),
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="M20 20l-4-4" />
      </>
    ),
    trash: (
      <>
        <path d="M3 6h18M8 6V4h8v2m3 0l-1 15H6L5 6M10 11v5m4-5v5" />
      </>
    ),
    edit: (
      <>
        <path d="M12 20h9M16.5 3.5a2.12 2.12 0 013 3L8 18l-4 1 1-4z" />
      </>
    ),
    check: <path d="M20 6L9 17l-5-5" />,
    x: <path d="M18 6L6 18M6 6l12 12" />,
    info: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 11v5m0-8h.01" />
      </>
    ),
    reset: (
      <>
        <path d="M3 12a9 9 0 109-9 9 9 0 00-6.36 2.64L3 8" />
        <path d="M3 3v5h5" />
      </>
    ),
    save: (
      <>
        <path d="M5 3h12l4 4v14H3V3h2zM7 3v6h10V3M8 21v-7h8v7" />
      </>
    ),
    alert: (
      <>
        <path d="M10.3 3.5L2.4 18a2 2 0 001.8 3h15.6a2 2 0 001.8-3L13.7 3.5a2 2 0 00-3.4 0z" />
        <path d="M12 9v4m0 4h.01" />
      </>
    ),
  };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

function AppHeader({
  dark,
  setDark,
  goHome,
}: {
  dark: boolean;
  setDark: (v: boolean) => void;
  goHome: () => void;
}) {
  return (
    <header className="topbar">
      <button className="brand" onClick={goHome} aria-label="Go to dashboard">
        <span className="brand-mark">
          <Icon name="check" size={18} />
        </span>
        <span>
          CLASS <b>ATTENDANCE</b>
        </span>
      </button>
      <button
        className="theme-switch"
        onClick={() => setDark(!dark)}
        aria-label={`Switch to ${dark ? "light" : "dark"} mode`}
      >
        <span className={!dark ? "active" : ""}>
          <Icon name="sun" size={17} />
        </span>
        <span className={dark ? "active" : ""}>
          <Icon name="moon" size={17} />
        </span>
      </button>
    </header>
  );
}

function PageHeader({
  title,
  subtitle,
  back,
}: {
  title: string;
  subtitle: string;
  back: () => void;
}) {
  return (
    <div className="page-heading">
      <button className="back-button" onClick={back} aria-label="Go back">
        <Icon name="back" />
      </button>
      <div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
    </div>
  );
}

function Dialog({
  title,
  children,
  confirmText,
  danger,
  onClose,
  onConfirm,
}: {
  title: string;
  children: ReactNode;
  confirmText: string;
  danger?: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title">
        <div className={`dialog-icon ${danger ? "danger" : ""}`}>
          <Icon name={danger ? "alert" : "info"} />
        </div>
        <h2 id="dialog-title">{title}</h2>
        <div className="dialog-copy">{children}</div>
        <div className="dialog-actions">
          <button className="button secondary" onClick={onClose}>
            Cancel
          </button>
          <button className={`button ${danger ? "danger" : "primary"}`} onClick={onConfirm}>
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

function Toast({ message }: { message: string }) {
  return (
    <div className="toast">
      <span>
        <Icon name="check" size={16} />
      </span>
      {message}
    </div>
  );
}

export default function App() {
  const [dark, setDark] = useStoredState("ca-theme-dark", false);
  const [students, setStudents] = useStoredState<Student[]>("ca-students", seedStudents);
  const [records, setRecords] = useStoredState<AttendanceRecord[]>("ca-records", seedRecords);
  const [page, setPage] = useState<Page>("dashboard");
  const [draft, setDraft] = useState<SessionDraft>(emptyDraft);
  const [activeStatuses, setActiveStatuses] = useState<Record<string, Status>>({});
  const [selectedRecord, setSelectedRecord] = useState<string | null>(null);
  const [toast, setToast] = useState("");

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2800);
    return () => clearTimeout(timer);
  }, [toast]);

  const activeStudents = useMemo(
    () =>
      students
        .filter(
          (s) => s.program === draft.program && s.year === draft.year && s.block === draft.block,
        )
        .sort((a, b) => a.name.localeCompare(b.name)),
    [students, draft],
  );
  const isAttendanceDirty = Object.values(activeStatuses).some(Boolean);

  function goHome() {
    if (
      page === "attendance" &&
      isAttendanceDirty &&
      !window.confirm("Leave this attendance sheet? Unsaved status changes will be lost.")
    )
      return;
    setPage("dashboard");
  }

  function openAttendance(nextDraft: SessionDraft) {
    setDraft(nextDraft);
    setActiveStatuses(
      Object.fromEntries(
        students
          .filter(
            (s) =>
              s.program === nextDraft.program &&
              s.year === nextDraft.year &&
              s.block === nextDraft.block,
          )
          .map((s) => [s.id, ""]),
      ),
    );
    setPage("attendance");
  }

  const selected = records.find((r) => r.id === selectedRecord);

  return (
    <div className="app">
      <AppHeader dark={dark} setDark={setDark} goHome={goHome} />
      <main>
        {page === "dashboard" && (
          <Dashboard students={students} records={records} navigate={setPage} />
        )}
        {page === "create" && (
          <CreateAttendance
            students={students}
            records={records}
            initial={draft}
            onBack={() => setPage("dashboard")}
            onContinue={openAttendance}
          />
        )}
        {page === "records" && (
          <RecordsPage
            records={records}
            onBack={() => setPage("dashboard")}
            onView={(id) => {
              setSelectedRecord(id);
              setPage("details");
            }}
            onDelete={(id) => {
              setRecords((v) => v.filter((r) => r.id !== id));
              setToast("Attendance record deleted");
            }}
          />
        )}
        {page === "students" && (
          <StudentsPage
            students={students}
            setStudents={setStudents}
            onBack={() => setPage("dashboard")}
            notify={setToast}
          />
        )}
        {page === "attendance" && (
          <AttendanceSheet
            draft={draft}
            students={activeStudents}
            statuses={activeStatuses}
            setStatuses={setActiveStatuses}
            records={records}
            onBack={() => {
              if (
                isAttendanceDirty &&
                !window.confirm("Go back? Your unsaved attendance changes will be lost.")
              )
                return;
              setPage("create");
            }}
            onSave={() => {
              const record: AttendanceRecord = {
                ...draft,
                id: crypto.randomUUID(),
                createdAt: Date.now(),
                attendance: activeStudents.map((s) => ({
                  studentId: s.id,
                  status: activeStatuses[s.id] as Exclude<Status, "">,
                })),
              };
              setRecords((v) => [record, ...v]);
              setSelectedRecord(record.id);
              setToast("Attendance saved successfully");
              setPage("details");
            }}
          />
        )}
        {page === "details" && selected && (
          <RecordDetails record={selected} students={students} onBack={() => setPage("records")} />
        )}
      </main>
      {toast && <Toast message={toast} />}
    </div>
  );
}

function Dashboard({
  students,
  records,
  navigate,
}: {
  students: Student[];
  records: AttendanceRecord[];
  navigate: (p: Page) => void;
}) {
  return (
    <section className="container dashboard">
      <div className="hero-copy">
        <span className="eyebrow">ACADEMIC WORKSPACE</span>
        <h1>CLASS ATTENDANCE</h1>
        <p>A simple workspace for recording student attendance and reviewing class records.</p>
      </div>
      <div className="dashboard-grid">
        <DashboardCard
          dark
          icon="plus"
          title="Create New Attendance"
          description="Start a new class attendance session."
          onClick={() => navigate("create")}
        />
        <DashboardCard
          icon="calendar"
          title="Attendance Records"
          description={`${records.length} saved attendance ${records.length === 1 ? "record" : "records"}`}
          onClick={() => navigate("records")}
        />
        <DashboardCard
          icon="users"
          title="Student List"
          description={`${students.length} registered ${students.length === 1 ? "student" : "students"} in the class roster`}
          onClick={() => navigate("students")}
        />
      </div>
      <div className="dashboard-foot">
        <span>
          <b>{students.length}</b> Registered students
        </span>
        <i />
        <span>
          <b>{records.length}</b> Saved sessions
        </span>
        <span className="ready">
          <i /> System ready
        </span>
      </div>
    </section>
  );
}

function DashboardCard({
  dark,
  icon,
  title,
  description,
  onClick,
}: {
  dark?: boolean;
  icon: string;
  title: string;
  description: string;
  onClick: () => void;
}) {
  return (
    <button className={`dashboard-card ${dark ? "navy" : ""}`} onClick={onClick}>
      <span className="card-icon">
        <Icon name={icon} size={24} />
      </span>
      <span className="card-text">
        <strong>{title}</strong>
        <span>{description}</span>
      </span>
      <span className="open-link">
        Open <Icon name="arrow" size={17} />
      </span>
    </button>
  );
}

function CreateAttendance({
  students,
  records,
  initial,
  onBack,
  onContinue,
}: {
  students: Student[];
  records: AttendanceRecord[];
  initial: SessionDraft;
  onBack: () => void;
  onContinue: (d: SessionDraft) => void;
}) {
  const [form, setForm] = useState<SessionDraft>(initial.instructor ? initial : emptyDraft());
  const [error, setError] = useState("");
  const count = students.filter(
    (s) => s.program === form.program && s.year === form.year && s.block === form.block,
  ).length;
  const update = (key: keyof SessionDraft, value: string) =>
    setForm((v) => ({
      ...v,
      [key]: value,
      ...(key === "year" || key === "program" ? { block: "" } : {}),
    }));
  function submit(e: FormEvent) {
    e.preventDefault();
    if (Object.values(form).some((v) => !v.trim()))
      return setError("Please complete all required fields.");
    if (!count)
      return setError("No students are registered in this class. Add students before continuing.");
    if (hasDuplicateSession(records, form))
      return setError(
        "An attendance session already exists for this subject, course code, and date.",
      );
    setError("");
    onContinue(form);
  }
  return (
    <section className="container page">
      <PageHeader
        title="Create New Attendance"
        subtitle="Enter the session details and select the class you are meeting."
        back={onBack}
      />
      <div className="section-label">NEW SESSION</div>
      <form className="form-card" onSubmit={submit}>
        <div className="form-intro">
          <h2>Session details</h2>
          <p>
            All fields are required. Sessions are checked by subject name, course code, and date.
            Select a class to load its students.
          </p>
        </div>
        {error && (
          <div className="form-error">
            <Icon name="alert" size={18} />
            {error}
          </div>
        )}
        <div className="form-grid">
          <div className="form-column">
            <Field label="Instructor / Professor Name">
              <input
                value={form.instructor}
                onChange={(e) => update("instructor", e.target.value)}
                placeholder="e.g. Prof. Juan Dela Cruz"
              />
            </Field>
            <Field label="Subject / Course Code">
              <input
                value={form.code}
                onChange={(e) => update("code", e.target.value.toUpperCase())}
                placeholder="e.g. CS 301"
              />
            </Field>
            <Field label="Year Level">
              <select value={form.year} onChange={(e) => update("year", e.target.value)}>
                <option value="">Select year level</option>
                {YEARS.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </Field>
            <Field label="Attendance Date">
              <input
                type="date"
                value={form.date}
                max="2099-12-31"
                onChange={(e) => update("date", e.target.value)}
              />
            </Field>
          </div>
          <div className="form-column">
            <Field label="Subject Name">
              <input
                value={form.subject}
                onChange={(e) => update("subject", e.target.value)}
                placeholder="e.g. Data Structures"
              />
            </Field>
            <Field label="Program">
              <select value={form.program} onChange={(e) => update("program", e.target.value)}>
                {PROGRAMS.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </Field>
            <Field label="Block / Section">
              <select
                value={form.block}
                disabled={!form.year}
                onChange={(e) => update("block", e.target.value)}
              >
                <option value="">Select block</option>
                {BLOCKS.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </Field>
            <div className="student-count">
              <span>
                <Icon name="users" />
              </span>
              <div>
                <strong>
                  {form.year && form.block
                    ? `${count} ${count === 1 ? "student" : "students"} will be loaded`
                    : "Select a class to view students"}
                </strong>
                <small>
                  From {form.program}
                  {form.year ? ` · ${form.year}` : ""}
                  {form.block ? ` · ${form.block}` : ""}
                </small>
              </div>
            </div>
          </div>
        </div>
        <div className="form-actions">
          <button type="button" className="button secondary" onClick={onBack}>
            Cancel
          </button>
          <button className="button primary">
            Continue to Attendance <Icon name="arrow" size={17} />
          </button>
        </div>
      </form>
    </section>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="field">
      <span>
        {label}
        <b>*</b>
      </span>
      {children}
    </label>
  );
}

function RecordsPage({
  records,
  onBack,
  onView,
  onDelete,
}: {
  records: AttendanceRecord[];
  onBack: () => void;
  onView: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const [search, setSearch] = useState("");
  const [block, setBlock] = useState("");
  const [date, setDate] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const filtered = records.filter(
    (r) =>
      (!search ||
        `${r.instructor} ${r.subject} ${r.code}`.toLowerCase().includes(search.toLowerCase())) &&
      (!block || r.block === block) &&
      (!date || r.date === date),
  );
  return (
    <section className="container page">
      <PageHeader
        title="Attendance Records"
        subtitle="Search, review, and manage saved sessions."
        back={onBack}
      />
      <div className="filter-card">
        <label className="search-input">
          <Icon name="search" size={18} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search instructor, subject, or code"
          />
        </label>
        <select value={block} onChange={(e) => setBlock(e.target.value)}>
          <option value="">All Blocks</option>
          {BLOCKS.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          aria-label="Filter by date"
        />
      </div>
      <div className="table-card">
        <div className="table-title">
          <div>
            <h2>Saved sessions</h2>
            <p>
              {filtered.length} {filtered.length === 1 ? "record" : "records"} found
            </p>
          </div>
        </div>
        {filtered.length ? (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Subject</th>
                  <th>Class</th>
                  <th>Instructor</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <strong>{r.code}</strong>
                    </td>
                    <td>{r.subject}</td>
                    <td>
                      <ClassBadge record={r} />
                    </td>
                    <td>{r.instructor}</td>
                    <td>{formatDate(r.date)}</td>
                    <td>
                      <div className="row-actions">
                        <button className="text-action view" onClick={() => onView(r.id)}>
                          View
                        </button>
                        <button className="text-action delete" onClick={() => setDeleteId(r.id)}>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            icon="calendar"
            title={records.length ? "No matching records" : "No attendance records yet"}
            text={
              records.length
                ? "Try adjusting your search or filters."
                : "Saved attendance sessions will appear here."
            }
          />
        )}
      </div>
      {deleteId && (
        <Dialog
          title="Delete Attendance Record?"
          danger
          confirmText="Yes, Delete"
          onClose={() => setDeleteId(null)}
          onConfirm={() => {
            onDelete(deleteId);
            setDeleteId(null);
          }}
        >
          <p>
            Are you sure you want to delete this attendance record? This action cannot be undone.
          </p>
        </Dialog>
      )}
    </section>
  );
}

function ClassBadge({ record }: { record: Pick<SessionDraft, "year" | "program" | "block"> }) {
  const yr = record.year?.charAt(0) || "";
  const prog =
    record.program === "BS Computer Science"
      ? "CS"
      : record.program === "BS Information Technology"
        ? "IT"
        : "IS";
  return (
    <span className="class-badge">
      {yr}-{prog}-{record.block.slice(-1)}
    </span>
  );
}

function StudentsPage({
  students,
  setStudents,
  onBack,
  notify,
}: {
  students: Student[];
  setStudents: React.Dispatch<React.SetStateAction<Student[]>>;
  onBack: () => void;
  notify: (s: string) => void;
}) {
  const [search, setSearch] = useState("");
  const [year, setYear] = useState("");
  const [program, setProgram] = useState("");
  const [block, setBlock] = useState("");
  const [editing, setEditing] = useState<Student | "new" | null>(null);
  const [deleting, setDeleting] = useState<Student | null>(null);
  const filtered = students.filter(
    (s) =>
      (!search || `${s.name} ${s.studentId}`.toLowerCase().includes(search.toLowerCase())) &&
      (!year || s.year === year) &&
      (!program || s.program === program) &&
      (!block || s.block === block),
  );
  const grouped = YEARS.map((y) => ({
    year: y,
    programs: PROGRAMS.map((p) => ({
      program: p,
      blocks: BLOCKS.map((b) => ({
        block: b,
        students: filtered
          .filter((s) => s.year === y && s.program === p && s.block === b)
          .sort((a, b) => a.name.localeCompare(b.name)),
      })).filter((g) => g.students.length),
    })).filter((g) => g.blocks.length),
  })).filter((g) => g.programs.length);

  return (
    <section className="container page">
      <PageHeader
        title="Student List"
        subtitle={`${students.length} registered ${students.length === 1 ? "student" : "students"} in the class roster.`}
        back={onBack}
      />
      <div className="student-toolbar">
        <div>
          <h2>Class roster</h2>
          <p>Add students first, then select their class when creating attendance.</p>
        </div>
        <button className="button purple" onClick={() => setEditing("new")}>
          <Icon name="plus" size={18} /> Add Student
        </button>
      </div>
      <div className="filter-card student-filters">
        <label className="search-input">
          <Icon name="search" size={18} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search student ID or name"
          />
        </label>
        <select value={year} onChange={(e) => setYear(e.target.value)}>
          <option value="">All Years</option>
          {YEARS.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <select value={program} onChange={(e) => setProgram(e.target.value)}>
          <option value="">All Programs</option>
          {PROGRAMS.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <select value={block} onChange={(e) => setBlock(e.target.value)}>
          <option value="">All Blocks</option>
          {BLOCKS.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </div>
      {grouped.length ? (
        <div className="student-groups">
          {grouped.map((group) => (
            <div className="year-group" key={group.year}>
              <div className="year-heading">
                <span>{group.year.toUpperCase()}</span>
                <i />{" "}
                <small>
                  {group.programs.reduce(
                    (n, p) => n + p.blocks.reduce((m, b) => m + b.students.length, 0),
                    0,
                  )}{" "}
                  students
                </small>
              </div>
              {group.programs.map((pg) => (
                <div className="program-group" key={pg.program}>
                  <h3>{pg.program}</h3>
                  {pg.blocks.map((bg) => (
                    <div className="table-card block-table" key={bg.block}>
                      <div className="block-heading">
                        <strong>{bg.block}</strong>
                        <span>{bg.students.length} students</span>
                      </div>
                      <div className="table-scroll">
                        <table>
                          <thead>
                            <tr>
                              <th>No.</th>
                              <th>Student ID</th>
                              <th>Student Name</th>
                              <th>Program</th>
                              <th>Year Level</th>
                              <th>Class</th>
                              <th>Action</th>
                            </tr>
                          </thead>
                          <tbody>
                            {bg.students.map((s, i) => (
                              <tr key={s.id}>
                                <td>{i + 1}</td>
                                <td>
                                  <span className="mono">{s.studentId}</span>
                                </td>
                                <td>
                                  <strong>{s.name}</strong>
                                </td>
                                <td>{s.program}</td>
                                <td>{s.year}</td>
                                <td>
                                  <span className="class-badge">
                                    {s.year.charAt(0)}-
                                    {s.program === "BS Computer Science"
                                      ? "CS"
                                      : s.program === "BS Information Technology"
                                        ? "IT"
                                        : "IS"}
                                    -{s.block.slice(-1)}
                                  </span>
                                </td>
                                <td>
                                  <div className="icon-actions">
                                    <button
                                      onClick={() => setEditing(s)}
                                      aria-label={`Edit ${s.name}`}
                                    >
                                      <Icon name="edit" size={17} />
                                    </button>
                                    <button
                                      className="red"
                                      onClick={() => setDeleting(s)}
                                      aria-label={`Delete ${s.name}`}
                                    >
                                      <Icon name="trash" size={17} />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          ))}
        </div>
      ) : (
        <div className="table-card">
          <EmptyState
            icon="users"
            title={students.length ? "No matching students" : "No students registered"}
            text={
              students.length
                ? "Try adjusting your search or filters."
                : "Add your first student to build the class roster."
            }
          />
        </div>
      )}
      {editing && (
        <StudentForm
          current={editing === "new" ? null : editing}
          students={students}
          onClose={() => setEditing(null)}
          onSave={(student) => {
            setStudents((v) =>
              editing === "new"
                ? [...v, student]
                : v.map((s) => (s.id === student.id ? student : s)),
            );
            setEditing(null);
            notify(
              editing === "new" ? "Student added successfully" : "Student information updated",
            );
          }}
        />
      )}
      {deleting && (
        <Dialog
          title="Delete Student?"
          danger
          confirmText="Yes, Delete"
          onClose={() => setDeleting(null)}
          onConfirm={() => {
            setStudents((v) => v.filter((s) => s.id !== deleting.id));
            notify("Student removed from the roster");
            setDeleting(null);
          }}
        >
          <p>
            Remove <strong>{deleting.name}</strong> from the class roster? This action cannot be
            undone.
          </p>
        </Dialog>
      )}
    </section>
  );
}

function StudentForm({
  current,
  students,
  onClose,
  onSave,
}: {
  current: Student | null;
  students: Student[];
  onClose: () => void;
  onSave: (s: Student) => void;
}) {
  const [form, setForm] = useState<Omit<Student, "id">>(
    current
      ? {
          studentId: current.studentId,
          name: current.name,
          program: current.program,
          year: current.year,
          block: current.block,
        }
      : {
          studentId: "",
          name: "",
          program: "BS Computer Science",
          year: "1st Year",
          block: "Block A",
        },
  );
  const [error, setError] = useState("");
  function submit(e: FormEvent) {
    e.preventDefault();
    if (Object.values(form).some((v) => !v.trim()))
      return setError("Please complete all required fields.");
    if (
      students.some(
        (s) => s.studentId.toLowerCase() === form.studentId.toLowerCase() && s.id !== current?.id,
      )
    )
      return setError("This Student ID is already registered.");
    onSave({ ...form, id: current?.id || crypto.randomUUID() });
  }
  const update = (key: keyof typeof form, value: string) =>
    setForm((v) => ({ ...v, [key]: value }));
  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <form className="student-modal" onSubmit={submit}>
        <div className="modal-head">
          <div>
            <span className="section-label">{current ? "EDIT RECORD" : "NEW STUDENT"}</span>
            <h2>{current ? "Edit Student" : "Add Student"}</h2>
            <p>Enter the student's information and class assignment.</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close">
            <Icon name="x" />
          </button>
        </div>
        {error && (
          <div className="form-error">
            <Icon name="alert" size={18} />
            {error}
          </div>
        )}
        <div className="modal-form-grid">
          <Field label="Student Name">
            <input
              autoFocus
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
              placeholder="e.g. Justine Baguatua"
            />
          </Field>
          <Field label="Student ID">
            <input
              value={form.studentId}
              onChange={(e) => update("studentId", e.target.value)}
              placeholder="e.g. 2023-001"
            />
          </Field>
          <Field label="Program">
            <select value={form.program} onChange={(e) => update("program", e.target.value)}>
              {PROGRAMS.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </Field>
          <Field label="Year Level">
            <select value={form.year} onChange={(e) => update("year", e.target.value)}>
              {YEARS.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </Field>
          <Field label="Block / Section">
            <select value={form.block} onChange={(e) => update("block", e.target.value)}>
              {BLOCKS.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </Field>
        </div>
        <div className="form-actions">
          <button type="button" className="button secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="button purple">
            <Icon name="save" size={17} /> {current ? "Save Changes" : "Save Student"}
          </button>
        </div>
      </form>
    </div>
  );
}

function AttendanceSheet({
  draft,
  students,
  statuses,
  setStatuses,
  records,
  onBack,
  onSave,
}: {
  draft: SessionDraft;
  students: Student[];
  statuses: Record<string, Status>;
  setStatuses: React.Dispatch<React.SetStateAction<Record<string, Status>>>;
  records: AttendanceRecord[];
  onBack: () => void;
  onSave: () => void;
}) {
  const [dialog, setDialog] = useState<"reset" | "save" | null>(null);
  const counts = getCounts(Object.values(statuses));
  const unmarked = students.length - counts.present - counts.absent - counts.excused;
  const duplicate = hasDuplicateSession(records, draft);
  const summary = [
    {
      key: "present",
      label: "PRESENT",
      count: counts.present,
      text: "Students Present",
      icon: "check",
    },
    { key: "absent", label: "ABSENT", count: counts.absent, text: "Students Absent", icon: "x" },
    {
      key: "excused",
      label: "EXCUSED",
      count: counts.excused,
      text: "Students Excused",
      icon: "info",
    },
  ];
  function requestSave() {
    if (unmarked) return setDialog("save");
    if (duplicate) return;
    onSave();
  }
  return (
    <section className="container page">
      <PageHeader
        title="Student Attendance Sheet"
        subtitle={`${draft.code} · ${classText(draft)} · ${formatDate(draft.date)}`}
        back={onBack}
      />
      <div className="session-card">
        <Info label="Instructor" value={draft.instructor} />
        <Info label="Subject" value={draft.subject} />
        <Info label="Class" value={classText(draft)} />
        <Info label="Date" value={formatDate(draft.date)} />
      </div>
      <div className="summary-grid">
        {summary.map((item) => (
          <div className={`summary-card ${item.key}`} key={item.key}>
            <span className="summary-icon">
              <Icon name={item.icon} size={22} />
            </span>
            <div>
              <small>{item.label}</small>
              <strong>{item.count}</strong>
              <p>{item.text}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="secondary-summary">
        <span>
          <b>TOTAL STUDENTS:</b> {students.length}
        </span>
        <i />
        <span>
          <b>NOT YET MARKED:</b>{" "}
          <strong className={unmarked ? "warning" : "complete"}>{unmarked}</strong>
        </span>
      </div>
      <div className="table-card attendance-table">
        <div className="table-title">
          <div>
            <h2>Class attendance</h2>
            <p>Assign one attendance status to every student.</p>
          </div>
          <span className="progress-pill">
            {students.length - unmarked} of {students.length} marked
          </span>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>No.</th>
                <th>Student Name</th>
                <th>Year / Program / Block</th>
                <th>Attendance Status</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s, i) => (
                <tr key={s.id}>
                  <td>{String(i + 1).padStart(2, "0")}</td>
                  <td>
                    <div className="student-name">
                      <strong>{s.name}</strong>
                      <small>{s.studentId}</small>
                    </div>
                  </td>
                  <td>
                    <div className="class-detail">
                      <strong>{s.year}</strong>
                      <small>
                        {s.program} · {s.block}
                      </small>
                    </div>
                  </td>
                  <td>
                    <select
                      className={`status-select ${statuses[s.id] || ""}`}
                      value={statuses[s.id] || ""}
                      onChange={(e) =>
                        setStatuses((v) => ({ ...v, [s.id]: e.target.value as Status }))
                      }
                    >
                      <option value="">Select Status</option>
                      <option value="present">Present (P)</option>
                      <option value="absent">Absent (A)</option>
                      <option value="excused">Excused (E)</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="attendance-actions">
          <div>
            <button
              className="button green"
              onClick={() =>
                setStatuses(Object.fromEntries(students.map((s) => [s.id, "present"])))
              }
            >
              <Icon name="check" size={17} /> Mark All Present
            </button>
            <button
              className="button secondary"
              onClick={() =>
                Object.values(statuses).some(Boolean) ? setDialog("reset") : setStatuses({})
              }
            >
              <Icon name="reset" size={17} /> Reset Status
            </button>
          </div>
          <button className="button primary" onClick={requestSave} disabled={duplicate}>
            <Icon name="save" size={17} /> {duplicate ? "Session Already Saved" : "Save Attendance"}
          </button>
        </div>
      </div>
      {dialog === "reset" && (
        <Dialog
          title="Reset Attendance Statuses?"
          danger
          confirmText="Yes, Reset"
          onClose={() => setDialog(null)}
          onConfirm={() => {
            setStatuses(Object.fromEntries(students.map((s) => [s.id, ""])));
            setDialog(null);
          }}
        >
          <p>All marked attendance statuses will return to Select Status. This cannot be undone.</p>
        </Dialog>
      )}
      {dialog === "save" && (
        <Dialog
          title="Attendance is incomplete"
          confirmText="Review Attendance"
          onClose={() => setDialog(null)}
          onConfirm={() => setDialog(null)}
        >
          <p>
            <strong>
              {unmarked} {unmarked === 1 ? "student has" : "students have"}
            </strong>{" "}
            not been marked. Assign every student a status before saving.
          </p>
        </Dialog>
      )}
    </section>
  );
}

function RecordDetails({
  record,
  students,
  onBack,
}: {
  record: AttendanceRecord;
  students: Student[];
  onBack: () => void;
}) {
  const attendees = record.attendance
    .map((a) => ({ ...a, student: students.find((s) => s.id === a.studentId) }))
    .filter((a) => a.student);
  const counts = getCounts(record.attendance.map((a) => a.status));
  return (
    <section className="container page">
      <PageHeader
        title="Attendance Record Details"
        subtitle={`${record.code} · ${classText(record)} · ${formatDate(record.date)}`}
        back={onBack}
      />
      <div className="session-card details-session">
        <Info label="Instructor" value={record.instructor} />
        <Info label="Subject" value={record.subject} />
        <Info label="Class" value={classText(record)} />
      </div>
      <div className="record-totals">
        <span className="present">
          <b>{counts.present}</b> Present
        </span>
        <span className="absent">
          <b>{counts.absent}</b> Absent
        </span>
        <span className="excused">
          <b>{counts.excused}</b> Excused
        </span>
      </div>
      <div className="table-card">
        <div className="table-title">
          <div>
            <h2>Attendance details</h2>
            <p>{attendees.length} students in this saved session</p>
          </div>
          <span className="saved-badge">
            <Icon name="check" size={15} /> Saved record
          </span>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>No.</th>
                <th>Student</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {attendees.map((a, i) => (
                <tr key={a.studentId}>
                  <td>{String(i + 1).padStart(2, "0")}</td>
                  <td>
                    <div className="student-name">
                      <strong>{a.student!.name}</strong>
                      <small>{a.student!.studentId}</small>
                    </div>
                  </td>
                  <td>
                    <StatusBadge status={a.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="info-item">
      <small>{label}</small>
      <strong>{value}</strong>
    </div>
  );
}

function StatusBadge({ status }: { status: Exclude<Status, ""> }) {
  return (
    <span className={`status-badge ${status}`}>
      <b>{status.charAt(0).toUpperCase()}</b>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

function EmptyState({ icon, title, text }: { icon: string; title: string; text: string }) {
  return (
    <div className="empty-state">
      <span>
        <Icon name={icon} size={25} />
      </span>
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
  );
}

function getCounts(statuses: Status[]) {
  return {
    present: statuses.filter((s) => s === "present").length,
    absent: statuses.filter((s) => s === "absent").length,
    excused: statuses.filter((s) => s === "excused").length,
  };
}

function classText(record: Pick<SessionDraft, "year" | "program" | "block">) {
  return `${record.year} · ${record.program} · ${record.block}`;
}

function formatDate(date: string) {
  if (!date) return "";
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}
