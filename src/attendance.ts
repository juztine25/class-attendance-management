type SubjectSession = {
  subject: string;
  code: string;
  date: string;
};

function normalize(value: string) {
  return value.trim().replace(/\s+/g, " ").toLowerCase();
}

// Class selection loads the roster; subject, course code, and date identify a session.
export function hasDuplicateSession(records: SubjectSession[], candidate: SubjectSession) {
  return records.some(
    (record) =>
      record.date === candidate.date &&
      normalize(record.subject) === normalize(candidate.subject) &&
      normalize(record.code) === normalize(candidate.code),
  );
}
