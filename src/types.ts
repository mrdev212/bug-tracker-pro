export type Severity = 'Low' | 'Medium' | 'High' | 'Critical';
export type Status = 'Todo' | 'Development' | 'Testing' | 'Completed';
export type TestCaseStatus = 'Not Run' | 'Pass' | 'Fail' | 'Blocked';
export type DefectStatus = 'Open' | 'In Progress' | 'Fixed' | 'Closed' | 'Reopened';

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  email: string;
  avatar: string;
}

export interface Project {
  id: string;
  name: string;
  key: string;
  description: string;
  icon: string;
}

export interface Comment {
  id: string;
  text: string;
  authorEmail: string;
  authorName: string;
  createdAt: string;
}

export interface User {
  email: string;
  name: string;
  isAdmin: boolean;
  role?: string;
  currentTaskId?: string;
}

export interface Attachment {
  id: string;
  type: 'image' | 'video' | 'file';
  url: string;
  name: string;
}

export interface BugTask {
  id: string;
  title: string;
  description: string;
  status: Status;
  severity: Severity;
  assigneeId: string;
  featureId?: string;
  attachments: Attachment[];
  creatorEmail: string;
  isPrivate: boolean;
  type: 'bug' | 'task' | 'feature' | 'story';
  issueKey: string;
  projectId: string;
  labels: string[];
  comments: Comment[];
  priority: 'Highest' | 'High' | 'Medium' | 'Low' | 'Lowest';
  createdAt: string;
}

export interface Feature {
  id: string;
  name: string;
  description: string;
  status: 'Planning' | 'In Progress' | 'Review' | 'Done';
  createdAt: string;
}

export interface TestCase {
  id: string;
  featureId: string;
  title: string;
  preconditions: string;
  steps: string;
  expectedResult: string;
  actualResult: string;
  status: TestCaseStatus;
  priority: Severity;
  createdAt: string;
}

export interface DefectReport {
  id: string;
  featureId: string;
  testCaseId: string;
  title: string;
  description: string;
  stepsToReproduce: string;
  severity: Severity;
  status: DefectStatus;
  environment: string;
  assigneeId: string;
  createdAt: string;
}

export interface AppContextType {
  tasks: BugTask[];
  members: TeamMember[];
  features: Feature[];
  testCases: TestCase[];
  defects: DefectReport[];
  projects: Project[];
  activeProject: Project | null;
  activeView: string;
  user: User | null;
  setUser: (user: User | null) => void;
  setActiveView: (view: string) => void;
  setActiveProject: (project: Project | null) => void;
  addProject: (p: Omit<Project, 'id'>) => void;
  addTask: (task: Omit<BugTask, 'id' | 'createdAt' | 'creatorEmail' | 'issueKey' | 'comments'>) => void;
  updateTask: (task: BugTask) => void;
  deleteTask: (taskId: string) => void;
  moveTask: (taskId: string, newStatus: Status) => void;
  addComment: (taskId: string, text: string) => void;
  addMember: (member: Omit<TeamMember, 'id' | 'avatar'>) => void;
  updateMember: (member: TeamMember) => void;
  deleteMember: (memberId: string) => void;
  addFeature: (feature: Omit<Feature, 'id' | 'createdAt'>) => void;
  updateFeature: (feature: Feature) => void;
  deleteFeature: (id: string) => void;
  addTestCase: (tc: Omit<TestCase, 'id' | 'createdAt'>) => void;
  updateTestCase: (tc: TestCase) => void;
  deleteTestCase: (id: string) => void;
  addDefect: (d: Omit<DefectReport, 'id' | 'createdAt'>) => void;
  updateDefect: (d: DefectReport) => void;
  deleteDefect: (id: string) => void;
  setCurrentTask: (taskId: string | null) => void;
}
