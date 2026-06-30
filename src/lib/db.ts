import {
  collection,
  doc,
  addDoc,
  deleteDoc,
  updateDoc,
  onSnapshot,
  query,
  orderBy,
} from "firebase/firestore";
import { db } from "./firebase";
import type { Chord, EarEntry, Routine, StrumPattern } from "./types";

// All data is scoped per user: users/{uid}/{collection}/{docId}

function col(uid: string, name: string) {
  return collection(db, "users", uid, name);
}

// ---- Chords ----
export function watchChords(uid: string, cb: (rows: Chord[]) => void) {
  const q = query(col(uid, "chords"), orderBy("createdAt", "desc"));
  return onSnapshot(q, (snap) => {
    cb(snap.docs.map((d) => ({ id: d.id, ...d.data() })) as Chord[]);
  });
}
export function addChord(uid: string, data: Omit<Chord, "id" | "createdAt">) {
  return addDoc(col(uid, "chords"), { ...data, createdAt: Date.now() });
}
export function updateChord(uid: string, id: string, data: Partial<Chord>) {
  return updateDoc(doc(db, "users", uid, "chords", id), data);
}
export function deleteChord(uid: string, id: string) {
  return deleteDoc(doc(db, "users", uid, "chords", id));
}

// ---- Ear training ----
export function watchEars(uid: string, cb: (rows: EarEntry[]) => void) {
  const q = query(col(uid, "ears"), orderBy("createdAt", "desc"));
  return onSnapshot(q, (snap) => {
    cb(snap.docs.map((d) => ({ id: d.id, ...d.data() })) as EarEntry[]);
  });
}
export function addEar(uid: string, data: Omit<EarEntry, "id" | "createdAt">) {
  return addDoc(col(uid, "ears"), { ...data, createdAt: Date.now() });
}

// ---- Routines ----
export function watchRoutines(uid: string, cb: (rows: Routine[]) => void) {
  const q = query(col(uid, "routines"), orderBy("createdAt", "desc"));
  return onSnapshot(q, (snap) => {
    cb(snap.docs.map((d) => ({ id: d.id, ...d.data() })) as Routine[]);
  });
}
export function addRoutine(uid: string, data: Omit<Routine, "id" | "createdAt">) {
  return addDoc(col(uid, "routines"), { ...data, createdAt: Date.now() });
}
export function updateRoutine(uid: string, id: string, data: Partial<Routine>) {
  return updateDoc(doc(db, "users", uid, "routines", id), data);
}
export function deleteRoutine(uid: string, id: string) {
  return deleteDoc(doc(db, "users", uid, "routines", id));
}

// ---- Strumming patterns ----
export function watchPatterns(uid: string, cb: (rows: StrumPattern[]) => void) {
  const q = query(col(uid, "patterns"), orderBy("createdAt", "desc"));
  return onSnapshot(q, (snap) => {
    cb(snap.docs.map((d) => ({ id: d.id, ...d.data() })) as StrumPattern[]);
  });
}
export function addPattern(
  uid: string,
  data: Omit<StrumPattern, "id" | "createdAt">
) {
  return addDoc(col(uid, "patterns"), { ...data, createdAt: Date.now() });
}
export function deletePattern(uid: string, id: string) {
  return deleteDoc(doc(db, "users", uid, "patterns", id));
}
