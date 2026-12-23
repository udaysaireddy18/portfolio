/** Synthetic data for the in-browser database. No real people or accounts. */
export const labSchema = `
PRAGMA foreign_keys = ON;
CREATE TABLE departments (id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE);
CREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT NOT NULL, department_id INTEGER REFERENCES departments(id), year INTEGER CHECK (year BETWEEN 1 AND 4));
CREATE TABLE courses (id INTEGER PRIMARY KEY, title TEXT NOT NULL, credits INTEGER NOT NULL);
CREATE TABLE enrolments (student_id INTEGER REFERENCES students(id), course_id INTEGER REFERENCES courses(id), marks INTEGER CHECK (marks BETWEEN 0 AND 100), PRIMARY KEY (student_id, course_id));
CREATE TABLE accounts (id INTEGER PRIMARY KEY, owner TEXT NOT NULL, balance INTEGER NOT NULL CHECK (balance >= 0));
INSERT INTO departments VALUES (1,'Computer Science'),(2,'Electronics'),(3,'Mechanical');
INSERT INTO students VALUES (1,'Student A',1,2),(2,'Student B',1,3),(3,'Student C',2,2),(4,'Student D',NULL,1),(5,'Student E',2,4),(6,'Student F',1,2);
INSERT INTO courses VALUES (1,'Databases',4),(2,'Operating Systems',4),(3,'Algorithms',3),(4,'Signals',3),(5,'Ethics',2);
INSERT INTO enrolments VALUES (1,1,88),(1,2,74),(1,3,91),(2,1,65),(2,3,79),(3,4,83),(3,1,70),(5,4,95),(6,2,58),(6,1,81);
INSERT INTO accounts VALUES (1,'Account A',500),(2,'Account B',200);
`;
