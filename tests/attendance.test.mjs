import assert from "node:assert/strict";
import test from "node:test";
import { hasDuplicateSession } from "../src/attendance.ts";

const session = {
  subject: "Data Structures",
  code: "CS 301",
  date: "2026-12-02",
  program: "BS Computer Science",
  year: "1st Year",
  block: "Block A",
};

test("blocks the same subject, course code, and date", () => {
  assert.equal(hasDuplicateSession([session], { ...session }), true);
});

test("allows another subject and course code for the same class and date", () => {
  assert.equal(
    hasDuplicateSession([session], { ...session, subject: "Algorithms", code: "CS 302" }),
    false,
  );
});

test("allows a changed subject name or course code", () => {
  assert.equal(hasDuplicateSession([session], { ...session, subject: "Algorithms" }), false);
  assert.equal(hasDuplicateSession([session], { ...session, code: "CS 302" }), false);
});

test("allows another date for the same subject and course code", () => {
  assert.equal(hasDuplicateSession([session], { ...session, date: "2026-12-03" }), false);
});

test("ignores casing and redundant spaces when matching subjects and codes", () => {
  assert.equal(
    hasDuplicateSession([session], {
      ...session,
      subject: "  DATA   STRUCTURES  ",
      code: " cs   301 ",
    }),
    true,
  );
});

test("does not use the block as the duplicate-session identity", () => {
  assert.equal(
    hasDuplicateSession([session], { ...session, block: "Block D", year: "3rd Year" }),
    true,
  );
});

test("allows the first attendance session", () => {
  assert.equal(hasDuplicateSession([], session), false);
});
