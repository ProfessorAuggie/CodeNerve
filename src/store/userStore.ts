import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { ProblemProgress, ProblemStatus, UserProfile, StudentRecord, AssignedTest } from '../types';
import {
  apiDeleteStudent, apiUpdateProfile, apiUpdateStudent, apiUpdateStudentApproval,
  getStoredAdminToken, getStoredToken, setStoredAdminToken, setStoredToken,
  type ApiResponse, type FacultyData, type StudentData,
} from '../lib/api';

interface CustomProblemSet {
  id: string;
  title: string;
  description: string;
  problemIds: string[];
  createdAt: string;
}

type PlanId = '15d' | '1m' | '3m' | '6m' | '1y';
function isPlan(value: unknown): value is PlanId {
  return value === '15d' || value === '1m' || value === '3m' || value === '6m' || value === '1y';
}

interface UserState {
  preferredPlan: PlanId;
  choosePlan: (id: string) => void;
  user: UserProfile;
  problemProgress: Record<string, ProblemProgress>;
  bookmarks: string[];
  completedLessons: string[];
  quizScores: Record<string, { score: number; total: number; date: string }>;
  customProblemSets: CustomProblemSet[];
  
  theme: 'dark' | 'light' | 'system';
  activePortal: 'global' | 'lpu';
  hasChosenTrack: boolean;
  showTrackModal: boolean;

  // Admin & Student Tracking State
  students: StudentRecord[];
  assignedTests: AssignedTest[];
  isAdminAuthenticated: boolean;
  isStudentAuthenticated: boolean;
  
  // Actions
  setTheme: (theme: 'dark' | 'light' | 'system') => void;
  toggleTheme: () => void;
  setActivePortal: (portal: 'global' | 'lpu') => void;
  chooseTrack: (track: 'global' | 'lpu') => void;
  openTrackModal: () => void;
  closeTrackModal: () => void;
  updateProblemStatus: (problemId: string, status: ProblemStatus, notes?: string, submissionUrl?: string) => void;
  toggleBookmark: (problemId: string) => void;
  markLessonComplete: (lessonId: string, completed?: boolean) => void;
  saveQuizResult: (quizId: string, score: number, total: number) => void;
  addCustomProblemSet: (set: Omit<CustomProblemSet, 'id' | 'createdAt'>) => void;
  deleteCustomProblemSet: (id: string) => void;
  resetProgress: () => void;
  updateStudentActivity: (activity: string) => void;
  recordAssignedTestSubmission: (testId: string, score: number, total: number) => void;
  syncCohortData: () => void;

  // Guest Task Guard & Auth Modal
  isAuthModalOpen: boolean;
  authModalAction: string;
  openAuthModal: (actionText?: string) => void;
  closeAuthModal: () => void;

  // Student Authentication Actions
  setAuthenticatedStudentFromBackend: (user: StudentData, restore?: boolean) => void;
  logoutStudent: () => void;
  clearSession: () => void;
  setAuthenticatedAdminFromBackend: (admin: FacultyData) => void;
  setStudentsFromBackend: (students: StudentData[]) => void;
  logoutAdmin: () => void;
  assignTest: (test: AssignedTest) => void;
  deleteAssignedTest: (testId: string) => void;
  approveStudent: (studentId: string) => Promise<void>;
  disapproveStudent: (studentId: string) => Promise<void>;
  deleteStudent: (studentId: string) => Promise<void>;
  updateUserProfile: (updates: Partial<UserProfile>) => Promise<void>;
  updateStudentByAdmin: (studentId: string, updates: Partial<StudentRecord>) => Promise<void>;
}

const INITIAL_STUDENTS: StudentRecord[] = [];

const INITIAL_ASSIGNED_TESTS: AssignedTest[] = [];

const defaultUser: UserProfile = {
  id: 'guest',
  name: 'Guest Learner',
  email: '',
  role: 'student',
  university: 'CodeNerve Explorer',
  semester: 1,
  registrationNumber: '',
  batch: 'Independent Study',
  track: 'global',
};

const STORE_KEY = 'codenerve_user_storage_v2';
const progressKey = (id: string) => 'codenerve:progress:' + id;
export type Progress = Pick<UserState, 'problemProgress' | 'bookmarks' | 'completedLessons' | 'quizScores' | 'customProblemSets'>;
type Preferences = Pick<UserState, 'preferredPlan' | 'theme' | 'activePortal' | 'hasChosenTrack' | 'assignedTests'>;
const emptyProgress: Progress = {
  problemProgress: {}, bookmarks: [], completedLessons: [], quizScores: {}, customProblemSets: [],
};
const guest = {
  ...emptyProgress,
  user: defaultUser,
  students: INITIAL_STUDENTS,
  isStudentAuthenticated: false,
  isAdminAuthenticated: false,
  isAuthModalOpen: false,
  authModalAction: '',
};

function readStorage(key: string) {
  try { return window.localStorage.getItem(key); } catch { return null; }
}
function writeStorage(key: string, value: string) {
  try { window.localStorage.setItem(key, value); } catch { /* In-memory state remains usable. */ }
}
export function learningData(state: Partial<Progress>): Progress {
  return {
    problemProgress: state.problemProgress || {},
    bookmarks: Array.isArray(state.bookmarks) ? state.bookmarks : [],
    completedLessons: Array.isArray(state.completedLessons) ? state.completedLessons : [],
    quizScores: state.quizScores || {},
    customProblemSets: Array.isArray(state.customProblemSets) ? state.customProblemSets : [],
  };
}
export function savedProgress(id: string): Progress | null {
  const saved = readStorage(progressKey(id));
  if (!saved) return null;
  try { return learningData(JSON.parse(saved)); } catch { return null; }
}

function studentRecord(data: StudentData): StudentRecord {
  return {
    id: data._id || data.id || '',
    name: data.name,
    email: data.email,
    registrationNumber: data.registrationNumber,
    track: data.track || 'global',
    batch: data.batch || 'Computer Science & Engineering',
    university: data.university,
    semester: data.semester,
    joinedAt: data.createdAt || new Date().toISOString(),
    status: data.status || 'offline',
    currentActivity: data.currentActivity || 'Active learner',
    lastActive: data.lastActive ? new Date(data.lastActive).toLocaleDateString() : 'Recently',
    solvedProblemIds: data.solvedProblemIds || [],
    totalSolved: data.solvedProblemIds?.length || 0,
    completedLessons: data.completedLessons || [],
    quizScores: data.quizScores || {},
    approvalStatus: data.approvalStatus,
  };
}

function requireSuccess(response: ApiResponse) {
  if (!response.success) throw new Error(response.message || 'Your changes could not be saved.');
}

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      ...guest,
      hasChosenTrack: true,
      showTrackModal: false,
      assignedTests: INITIAL_ASSIGNED_TESTS,
      openAuthModal: (actionText = 'perform interactive learning tasks') =>
        set({ isAuthModalOpen: true, authModalAction: actionText }),
      closeAuthModal: () => set({ isAuthModalOpen: false }),

      preferredPlan: '3m',
      choosePlan: id => { if (isPlan(id) && id !== get().preferredPlan) set({ preferredPlan: id }); },
      theme: 'system',
      activePortal: 'global',

      setTheme: (theme) => {
        set({ theme });
        if (typeof document !== 'undefined') {
          const isDark =
            theme === 'dark' ||
            (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
          document.documentElement.classList.toggle('dark', isDark);
          document.documentElement.classList.toggle('light', !isDark);
          document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
        }
      },

      toggleTheme: () => {
        set((state) => {
          const isDarkNow = typeof document !== 'undefined'
            ? document.documentElement.classList.contains('dark')
            : state.theme === 'dark';
          const next = isDarkNow ? 'light' : 'dark';
          if (typeof document !== 'undefined') {
            document.documentElement.classList.toggle('dark', next === 'dark');
            document.documentElement.classList.toggle('light', next === 'light');
            document.documentElement.style.colorScheme = next;
          }
          return { theme: next };
        });
      },

      setActivePortal: (portal) => set({ activePortal: portal }),

      chooseTrack: (track) => set({ activePortal: track, hasChosenTrack: true, showTrackModal: false }),

      openTrackModal: () => set({ showTrackModal: true }),

      closeTrackModal: () => set({ showTrackModal: false }),

      updateProblemStatus: (problemId, status, notes, submissionUrl) => {
        if (!get().isStudentAuthenticated || get().user.id === 'guest') {
          get().openAuthModal('mark questions completed or track DSA progress');
          return;
        }
        set((state) => {
          const progressMap = state.problemProgress || {};
          const current = progressMap[problemId];
          const isNowSolved = status === 'SOLVED';
          const newProgressMap = {
            ...progressMap,
            [problemId]: {
              problemId,
              status,
              firstAttempted: current?.firstAttempted || new Date().toISOString(),
              solvedAt: isNowSolved ? (current?.solvedAt || new Date().toISOString()) : undefined,
              lastUpdated: new Date().toISOString(),
              notes: notes !== undefined ? notes : current?.notes,
              submissionUrl: submissionUrl !== undefined ? submissionUrl : current?.submissionUrl,
            },
          };

          const allSolvedIds = Object.values(newProgressMap)
            .filter((p) => p.status === 'SOLVED')
            .map((p) => p.problemId);

          const currentUserId = state.user?.id;
          const currentRegNo = state.user?.registrationNumber;
          const currentEmail = state.user?.email?.toLowerCase();

          const updatedStudents = (state.students || []).map((s) => {
            const matches =
              s.id === currentUserId ||
              (currentRegNo && s.registrationNumber === currentRegNo) ||
              (currentEmail && s.email && s.email.toLowerCase() === currentEmail);

            if (matches) {
              const activityText = isNowSolved
                ? `Solved problem: ${problemId}`
                : status === 'ATTEMPTED'
                ? `Attempting problem: ${problemId}`
                : `Reviewing problem: ${problemId}`;

              return {
                ...s,
                solvedProblemIds: allSolvedIds,
                totalSolved: allSolvedIds.length,
                currentActivity: activityText,
                lastActive: 'Just now',
                status: 'online' as const,
              };
            }
            return s;
          });


          return {
            problemProgress: newProgressMap,
            students: updatedStudents,
          };
        });
      },

      toggleBookmark: (problemId) => {
        if (!get().isStudentAuthenticated || get().user.id === 'guest') {
          get().openAuthModal('bookmark problems for revision');
          return;
        }
        set((state) => {
          const list = state.bookmarks || [];
          const isBookmarked = list.includes(problemId);
          return {
            bookmarks: isBookmarked
              ? list.filter((id) => id !== problemId)
              : [...list, problemId],
          };
        });
      },

      markLessonComplete: (lessonId, completed = true) => {
        if (!get().isStudentAuthenticated || get().user.id === 'guest') {
          get().openAuthModal('mark curriculum lessons completed');
          return;
        }
        set((state) => {
          const list = state.completedLessons || [];
          const exists = list.includes(lessonId);
          let nextList = list;
          if (completed && !exists) {
            nextList = [...list, lessonId];
          } else if (!completed && exists) {
            nextList = list.filter((id) => id !== lessonId);
          }

          const currentUserId = state.user?.id;
          const currentRegNo = state.user?.registrationNumber;
          const currentEmail = state.user?.email?.toLowerCase();

          const updatedStudents = (state.students || []).map((s) => {
            const matches =
              s.id === currentUserId ||
              (currentRegNo && s.registrationNumber === currentRegNo) ||
              (currentEmail && s.email && s.email.toLowerCase() === currentEmail);

            if (matches) {
              return {
                ...s,
                completedLessons: nextList,
                currentActivity: completed ? `Completed curriculum lesson: ${lessonId}` : `Revisiting lesson: ${lessonId}`,
                lastActive: 'Just now',
                status: 'online' as const,
              };
            }
            return s;
          });


          return {
            completedLessons: nextList,
            students: updatedStudents,
          };
        });
      },

      saveQuizResult: (quizId, score, total) => {
        if (!get().isStudentAuthenticated || get().user.id === 'guest') {
          get().openAuthModal('save quiz results and assessment scores');
          return;
        }
        set((state) => {
          const newQuizScores = {
            ...(state.quizScores || {}),
            [quizId]: { score, total, date: new Date().toISOString() },
          };
          const currentUserId = state.user?.id;
          const currentRegNo = state.user?.registrationNumber;
          const currentEmail = state.user?.email?.toLowerCase();

          const updatedStudents = (state.students || []).map((s) => {
            const matches =
              s.id === currentUserId ||
              (currentRegNo && s.registrationNumber === currentRegNo) ||
              (currentEmail && s.email && s.email.toLowerCase() === currentEmail);

            if (matches) {
              return {
                ...s,
                quizScores: newQuizScores,
                currentActivity: `Completed quiz ${quizId} with score ${score}/${total}`,
                lastActive: 'Just now',
                status: 'online' as const,
              };
            }
            return s;
          });


          return {
            quizScores: newQuizScores,
            students: updatedStudents,
          };
        });
      },

      updateStudentActivity: (activity: string) =>
        set((state) => {
          const currentUserId = state.user?.id;
          const currentRegNo = state.user?.registrationNumber;
          const currentEmail = state.user?.email?.toLowerCase();
          if (!currentUserId || currentUserId === 'guest') return state;

          const updatedStudents = (state.students || []).map((s) => {
            const matches =
              s.id === currentUserId ||
              (currentRegNo && s.registrationNumber === currentRegNo) ||
              (currentEmail && s.email && s.email.toLowerCase() === currentEmail);

            if (matches) {
              return {
                ...s,
                currentActivity: activity,
                lastActive: 'Just now',
                status: 'online' as const,
              };
            }
            return s;
          });


          return { students: updatedStudents };
        }),

      recordAssignedTestSubmission: (testId: string, score: number, total: number) => {
        if (!get().isStudentAuthenticated || get().user.id === 'guest') {
          get().openAuthModal('submit assigned tests and coursework');
          return;
        }
        set((state) => {
          const currentUserId = state.user?.id;
          const currentRegNo = state.user?.registrationNumber;
          const currentEmail = state.user?.email?.toLowerCase();
          const nowIso = new Date().toISOString();

          const updatedStudents = (state.students || []).map((s) => {
            const matches =
              s.id === currentUserId ||
              (currentRegNo && s.registrationNumber === currentRegNo) ||
              (currentEmail && s.email && s.email.toLowerCase() === currentEmail);

            if (matches) {
              const subs = s.assignedTestSubmissions ? { ...s.assignedTestSubmissions } : {};
              subs[testId] = { score, total, submittedAt: nowIso };
              return {
                ...s,
                assignedTestSubmissions: subs,
                currentActivity: `Submitted test ${testId} (${score}/${total} marks)`,
                lastActive: 'Just now',
                status: 'online' as const,
              };
            }
            return s;
          });

          const updatedTests = (state.assignedTests || []).map((t) => {
            if (t.id === testId) {
              return { ...t, submissionsCount: (t.submissionsCount || 0) + 1 };
            }
            return t;
          });


          return {
            students: updatedStudents,
            assignedTests: updatedTests,
          };
        });
      },

      syncCohortData: () => {
        if (typeof window !== 'undefined') void useUserStore.persist.rehydrate();
      },

      addCustomProblemSet: (setInfo) => {
        if (!get().isStudentAuthenticated || get().user.id === 'guest') {
          get().openAuthModal('create custom problem sets');
          return;
        }
        set((state) => ({
          customProblemSets: [
            ...(state.customProblemSets || []),
            {
              ...setInfo,
              id: 'set-' + crypto.randomUUID(),
              createdAt: new Date().toISOString(),
            },
          ],
        }));
      },

      deleteCustomProblemSet: (id) =>
        set((state) => ({
          customProblemSets: (state.customProblemSets || []).filter((s) => s.id !== id),
        })),

      resetProgress: () => set((state) => ({
        ...emptyProgress,
        customProblemSets: state.customProblemSets,
        students: state.students.map(student => student.id === state.user.id
          ? { ...student, solvedProblemIds: [], totalSolved: 0, completedLessons: [], quizScores: {} }
          : student),
      })),

      setAuthenticatedStudentFromBackend: (student, restore = false) => {
        const record = studentRecord(student);
        if (!getStoredToken() || !record.id || student.role !== 'student' || record.approvalStatus !== 'approved') return;
        const local = get().user.id === record.id ? learningData(get()) : savedProgress(record.id);
        // Only import database defaults for a new device. A user's deliberate
        // local reset must survive a refresh and signing in again.
        const progress = local || {
          ...emptyProgress,
          completedLessons: record.completedLessons,
          quizScores: record.quizScores,
          problemProgress: Object.fromEntries(record.solvedProblemIds.map(problemId => [
            problemId, { problemId, status: 'SOLVED' as const, lastUpdated: record.joinedAt },
          ])),
        };
        const solved = Object.values(progress.problemProgress).filter(p => p.status === 'SOLVED').map(p => p.problemId);
        set({
          ...guest,
          ...progress,
          user: {
            id: record.id, name: record.name, role: 'student', email: record.email,
            university: student.university || 'Global Student Cohort',
            registrationNumber: record.registrationNumber, semester: student.semester || 3,
            batch: record.batch, avatar: student.avatar, track: record.track, approvalStatus: record.approvalStatus,
          },
          students: [{ ...record, solvedProblemIds: solved, totalSolved: solved.length,
            completedLessons: progress.completedLessons, quizScores: progress.quizScores }],
          isStudentAuthenticated: true,
          activePortal: restore ? get().activePortal : record.track,
          hasChosenTrack: true,
        });
      },

      clearSession: () => set(guest),
      logoutStudent: () => {
        if (get().user.id.startsWith('sb:')) { window.dispatchEvent(new Event('learning:logout')); return; }
        setStoredToken(null);
        set(guest);
      },

      setAuthenticatedAdminFromBackend: (admin) => {
        if (!getStoredAdminToken() || admin.role !== 'admin' || !admin.id) return;
        set({
          ...guest,
          user: { ...defaultUser, semester: 0, track: 'lpu', ...admin, role: 'admin' },
          isAdminAuthenticated: true,
        });
      },

      setStudentsFromBackend: (students) => {
        if (get().isAdminAuthenticated) set({ students: students.map(studentRecord) });
      },

      logoutAdmin: () => {
        setStoredAdminToken(null);
        set(guest);
      },

      // Admin Test Assignment Action
      assignTest: (testData) =>
        set((state) => {
          if (!state.isAdminAuthenticated) return state;
          return {
            assignedTests: [testData, ...state.assignedTests.filter(test => test.id !== testData.id)],
          };
        }),

      deleteAssignedTest: (testId) =>
        set((state) => {
          if (!state.isAdminAuthenticated) return state;
          return {
            assignedTests: (state.assignedTests || []).filter((t) => t.id !== testId),
          };
        }),

      approveStudent: async (id) => {
        requireSuccess(await apiUpdateStudentApproval(id, 'approved'));
        if (get().isAdminAuthenticated) set(state => ({
          students: state.students.map(s => s.id === id ? { ...s, approvalStatus: 'approved' as const } : s),
        }));
      },
      disapproveStudent: async (id) => {
        requireSuccess(await apiUpdateStudentApproval(id, 'disapproved'));
        if (get().isAdminAuthenticated) set(state => ({
          students: state.students.map(s => s.id === id ? { ...s, approvalStatus: 'disapproved' as const } : s),
        }));
      },
      deleteStudent: async (id) => {
        requireSuccess(await apiDeleteStudent(id));
        if (get().isAdminAuthenticated) set(state => ({ students: state.students.filter(s => s.id !== id) }));
      },
      updateUserProfile: async (updates) => {
        const { user, isStudentAuthenticated, isAdminAuthenticated } = get();
        const { name, email, registrationNumber, university, semester, track, batch, avatar } = updates;
        if (isAdminAuthenticated) {
          // The passcode account has no corresponding student document.
          set({ user: { ...user, ...updates, id: user.id, role: 'admin' } });
          return;
        }
        if (!isStudentAuthenticated) throw new Error('Sign in to edit your profile.');
        const response = await apiUpdateProfile({ name, email, registrationNumber, university, semester, track, batch, avatar });
        requireSuccess(response);
        if (!response.user || get().user.id !== user.id) throw new Error('Please sign in again.');
        get().setAuthenticatedStudentFromBackend(response.user);
      },
      updateStudentByAdmin: async (id, updates) => {
        const result = await apiUpdateStudent(id, updates);
        requireSuccess(result);
        if (!result.student || !get().isAdminAuthenticated) throw new Error('Please sign in again.');
        const saved = studentRecord(result.student);
        set(state => ({ students: state.students.map(s => s.id === id ? saved : s) }));
      },
    }),
    {
      name: STORE_KEY,
      storage: createJSONStorage<Preferences>(() => ({
        getItem: readStorage,
        setItem: writeStorage,
        removeItem(key) { try { window.localStorage.removeItem(key); } catch { /* No storage */ } },
      })),
      partialize: ({ theme, activePortal, preferredPlan, hasChosenTrack, assignedTests }) =>
        ({ theme, activePortal, preferredPlan, hasChosenTrack, assignedTests }),
      merge: (persisted, current) => {
        const saved = persisted as UserState | undefined;
        if (!saved) return current;
        // Upgrade the previous single-profile cache without restoring any
        // authentication flags, personal details or previous faculty roster.
        if (saved.isStudentAuthenticated && saved.user?.role === 'student' && saved.user.id && saved.user.id !== 'guest') {
          const key = progressKey(saved.user.id);
          if (!readStorage(key)) writeStorage(key, JSON.stringify(learningData(saved)));
        }
        const settings: Preferences = {
          preferredPlan: isPlan(saved.preferredPlan) ? saved.preferredPlan : '3m',
          theme: saved.theme === 'light' || saved.theme === 'dark' ? saved.theme : 'system',
          activePortal: saved.activePortal === 'lpu' ? 'lpu' : 'global',
          hasChosenTrack: saved.hasChosenTrack ?? true,
          assignedTests: Array.isArray(saved.assignedTests) ? saved.assignedTests : [],
        };
        if (saved.user && (!saved.isStudentAuthenticated || saved.user.id === 'guest' || readStorage(progressKey(saved.user.id)))) {
          writeStorage(STORE_KEY, JSON.stringify({ state: settings, version: 0 }));
        }
        return { ...current, ...settings };
      },
    }
  )
);

if (typeof window !== 'undefined') {
  useUserStore.subscribe((state, previous) => {
    if (!state.isStudentAuthenticated || state.user.id === 'guest' || state.user.id.startsWith('sb:')) return;
    if (state.user.id === previous.user.id &&
        state.problemProgress === previous.problemProgress && state.quizScores === previous.quizScores &&
        state.completedLessons === previous.completedLessons && state.bookmarks === previous.bookmarks &&
        state.customProblemSets === previous.customProblemSets) return;
    writeStorage(progressKey(state.user.id), JSON.stringify(learningData(state)));
  });

  window.addEventListener('storage', event => {
    // Hydrate without writing back an identical message to other tabs.
    if (event.key === STORE_KEY) void useUserStore.persist.rehydrate();
    const state = useUserStore.getState();
    if (!state.user.id.startsWith('sb:') && state.isStudentAuthenticated && event.key === progressKey(state.user.id)) {
      const progress = savedProgress(state.user.id);
      if (progress) useUserStore.setState(progress);
    }
  });
}

// The remote JSON can supply study data and preferences only. Never merge
// arbitrary server keys into the authenticated session or its actions.
type LearnerSnapshot = Partial<Progress & Pick<UserState, 'theme' | 'activePortal' | 'preferredPlan'>>;
export function learnerAdapter() {
  let id = '';
  let unsubscribe: (() => void) | undefined;
  let applying = false;
  function restore(data: LearnerSnapshot) {
    const { user } = useUserStore.getState();
    if (user.id !== id) return;
    const progress = learningData(data);
    const solvedProblemIds = Object.values(progress.problemProgress)
      .filter(item => item?.status === 'SOLVED').map(item => item.problemId);
    applying = true;
    try {
      useUserStore.setState({
        ...progress,
        ...(isPlan(data.preferredPlan) && {preferredPlan: data.preferredPlan}),
        ...((data.theme === 'light' || data.theme === 'dark' || data.theme === 'system') && {theme: data.theme}),
        ...((data.activePortal === 'lpu' || data.activePortal === 'global') && {activePortal: data.activePortal}),
        students: [studentRecord({
        ...user, registrationNumber: '', solvedProblemIds,
        completedLessons: progress.completedLessons, quizScores: progress.quizScores,
      })] });
    } finally { applying = false; }
  }
  return {
    start(account: {id: string; email: string}, initial: LearnerSnapshot, change: (data: LearnerSnapshot, reset: boolean) => void) {
      id = 'sb:' + account.id;
      useUserStore.setState({ ...guest, isStudentAuthenticated: true, hasChosenTrack: true,
        user: { ...defaultUser, id, name: account.email.split('@')[0], email: account.email } });
      restore(initial);
      unsubscribe = useUserStore.subscribe((state, previous) => {
        if (applying || state.user.id !== id) return;
        const { theme, activePortal, preferredPlan } = state;
        if (theme !== previous.theme || activePortal !== previous.activePortal || preferredPlan !== previous.preferredPlan ||
            Object.keys(emptyProgress).some(key => state[key as keyof Progress] !== previous[key as keyof Progress])) {
          change({ ...learningData(state), theme, activePortal, preferredPlan }, state.problemProgress === emptyProgress.problemProgress &&
            state.problemProgress !== previous.problemProgress);
        }
      });
    },
    restore,
    stop() {
      unsubscribe?.();
      if (useUserStore.getState().user.id === id) useUserStore.getState().clearSession();
    },
  };
}
