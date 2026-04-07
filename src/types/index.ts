export type UserRole = 'student' | 'teacher' | 'admin';

export interface UserProfile {
  uid: string;
  email: string;
  name: string;
  role: UserRole;
  profilePic?: string;
  createdAt: string;
}

export interface StudentData {
  uid: string;
  rollNumber: string;
  department: string;
  section: string;
  enrolledSubjects: string[];
  cgpa: number;
  attendancePercentage: number;
}

export interface TeacherData {
  uid: string;
  department: string;
  assignedSubjects: string[];
}

export interface Subject {
  id: string;
  code: string;
  name: string;
  credits: number;
  department: string;
}

export interface Attendance {
  id: string;
  studentId: string;
  subjectId: string;
  date: string;
  status: 'P' | 'A' | 'L';
  reason?: string;
  markedBy: string;
}

export interface Result {
  id: string;
  studentId: string;
  subjectId: string;
  marks: number;
  maxMarks: number;
  grade: string;
  examType: string;
  publishedAt: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  targetRole: 'all' | 'student' | 'teacher';
  authorId: string;
  date: string;
}

export interface Fee {
  studentId: string;
  totalAmount: number;
  paidAmount: number;
  status: 'paid' | 'pending' | 'partial';
}
