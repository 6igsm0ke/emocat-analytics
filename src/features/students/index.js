/** Public API of the students feature: a slice, an API client and the five pages of its nested routes. */
export { createStudentsApi } from './api/studentsApi';
export { studentsSlice } from './model/studentsSlice';
export const StudentsPage = () => import('./ui/StudentsPage');
export const StudentPage = () => import('./ui/StudentPage');
export const StudentOverview = () => import('./ui/StudentOverview');
export const StudentSessions = () => import('./ui/StudentSessions');
export const StudentWellbeing = () => import('./ui/StudentWellbeing');

/** @typedef {import('./model/studentsSlice').StudentsDeps} StudentsDeps */
