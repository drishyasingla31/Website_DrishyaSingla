import { UserProfile, StudentData, TeacherData, Subject, Attendance, Result, Announcement } from '../types';

const DEPARTMENTS = ['Computer Science', 'Mechanical Engineering', 'Electrical Engineering', 'Civil Engineering', 'Information Technology'];
const SUBJECT_NAMES = [
  { code: 'CS101', name: 'Introduction to Computer Science', dept: 'Computer Science' },
  { code: 'CS102', name: 'Data Structures & Algorithms', dept: 'Computer Science' },
  { code: 'ME101', name: 'Thermodynamics', dept: 'Mechanical Engineering' },
  { code: 'EE101', name: 'Circuit Theory', dept: 'Electrical Engineering' },
  { code: 'CE101', name: 'Structural Analysis', dept: 'Civil Engineering' },
  { code: 'IT101', name: 'Web Technologies', dept: 'Information Technology' },
  { code: 'MA101', name: 'Engineering Mathematics I', dept: 'General' },
  { code: 'PH101', name: 'Applied Physics', dept: 'General' },
];

const generateRandomStudents = (count: number): { users: UserProfile[], students: StudentData[] } => {
  const users: UserProfile[] = [];
  const students: StudentData[] = [];
  const names = ['Alex Johnson', 'Emma Watson', 'Liam Neeson', 'Sophia Loren', 'Noah Centineo', 'Olivia Rodrigo', 'James Bond', 'Isabella Swan', 'Ethan Hunt', 'Mia Wallace', 'Lucas Scott', 'Ava Max', 'Mason Mount', 'Charlotte Flair', 'Logan Paul', 'Amelia Earhart', 'Benjamin Franklin', 'Harper Lee', 'Elijah Wood', 'Evelyn Salt'];
  
  for (let i = 0; i < count; i++) {
    const uid = `student-${i + 1}`;
    const name = names[i % names.length] + (i >= names.length ? ` ${Math.floor(i / names.length)}` : '');
    const dept = DEPARTMENTS[Math.floor(Math.random() * DEPARTMENTS.length)];
    
    users.push({
      uid,
      email: `student${i + 1}@gmail.com`,
      name,
      role: 'student',
      createdAt: new Date().toISOString()
    });

    students.push({
      uid,
      rollNumber: `${dept.substring(0, 2).toUpperCase()}2026${String(i + 1).padStart(3, '0')}`,
      department: dept,
      section: ['A', 'B', 'C'][Math.floor(Math.random() * 3)],
      enrolledSubjects: SUBJECT_NAMES.filter(s => s.dept === dept || s.dept === 'General').map(s => s.code),
      cgpa: parseFloat((Math.random() * (4.0 - 2.5) + 2.5).toFixed(2)),
      attendancePercentage: Math.floor(Math.random() * (98 - 65) + 65)
    });
  }
  return { users, students };
};

const generateRandomTeachers = (count: number): { users: UserProfile[], teachers: TeacherData[] } => {
  const users: UserProfile[] = [];
  const teachers: TeacherData[] = [];
  const names = ['Prof. John Smith', 'Dr. Sarah Connor', 'Prof. Charles Xavier', 'Dr. Bruce Banner', 'Prof. Minerva McGonagall', 'Dr. Stephen Strange', 'Prof. Albus Dumbledore', 'Dr. Jane Foster'];
  
  for (let i = 0; i < count; i++) {
    const uid = `teacher-${i + 1}`;
    const name = names[i % names.length];
    const dept = DEPARTMENTS[Math.floor(Math.random() * DEPARTMENTS.length)];
    
    users.push({
      uid,
      email: `teacher${i + 1}@gmail.com`,
      name,
      role: 'teacher',
      createdAt: new Date().toISOString()
    });

    teachers.push({
      uid,
      department: dept,
      assignedSubjects: SUBJECT_NAMES.filter(s => s.dept === dept).map(s => s.code)
    });
  }
  return { users, teachers };
};

const { users: studentUsers, students: randomStudents } = generateRandomStudents(20);
const { users: teacherUsers, teachers: randomTeachers } = generateRandomTeachers(8);

export const MOCK_USERS: UserProfile[] = [
  {
    uid: 'admin-1',
    email: 'admin@gmail.com',
    name: 'System Admin',
    role: 'admin',
    createdAt: new Date().toISOString()
  },
  ...teacherUsers,
  ...studentUsers,
  // Keep the original ones for quick access
  { uid: 'teacher-1', email: 'teacher@gmail.com', name: 'Prof. John Smith', role: 'teacher', createdAt: new Date().toISOString() },
  { uid: 'student-1', email: 'student@gmail.com', name: 'Alex Johnson', role: 'student', createdAt: new Date().toISOString() }
];

export const MOCK_STUDENTS: StudentData[] = [
  ...randomStudents,
  {
    uid: 'student-1',
    rollNumber: 'CS2026001',
    department: 'Computer Science',
    section: 'A',
    enrolledSubjects: ['CS101', 'CS102', 'MA101'],
    cgpa: 3.8,
    attendancePercentage: 85
  }
];

export const MOCK_TEACHERS: TeacherData[] = [
  ...randomTeachers,
  {
    uid: 'teacher-1',
    department: 'Computer Science',
    assignedSubjects: ['CS101', 'CS102']
  }
];

export const MOCK_SUBJECTS: Subject[] = SUBJECT_NAMES.map((s, i) => ({
  id: `sub${i + 1}`,
  code: s.code,
  name: s.name,
  credits: Math.floor(Math.random() * 2) + 3,
  department: s.dept
}));

export const MOCK_ATTENDANCE: Attendance[] = MOCK_STUDENTS.flatMap(s => 
  s.enrolledSubjects.map((subId, i) => ({
    id: `att-${s.uid}-${i}`,
    studentId: s.uid,
    subjectId: MOCK_SUBJECTS.find(sub => sub.code === subId)?.id || 'sub1',
    date: new Date(Date.now() - Math.random() * 1000000000).toISOString().split('T')[0],
    status: Math.random() > 0.1 ? 'P' : 'A',
    markedBy: 'teacher-1'
  }))
);

export const MOCK_RESULTS: Result[] = MOCK_STUDENTS.flatMap(s => 
  s.enrolledSubjects.slice(0, 2).map((subId, i) => {
    const marks = Math.floor(Math.random() * 40) + 60;
    return {
      id: `res-${s.uid}-${i}`,
      studentId: s.uid,
      subjectId: MOCK_SUBJECTS.find(sub => sub.code === subId)?.id || 'sub1',
      marks,
      maxMarks: 100,
      grade: marks >= 90 ? 'A+' : marks >= 80 ? 'A' : marks >= 70 ? 'B' : 'C',
      examType: 'Mid-Term',
      publishedAt: new Date(Date.now() - 864000000).toISOString()
    };
  })
);

export const MOCK_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'ann1',
    title: "Mid-Term Exams Schedule",
    content: "The mid-term exams for the Spring 2026 semester will commence from April 20th. Please check the timetable for details.",
    targetRole: "all",
    authorId: "admin-1",
    date: new Date().toISOString()
  },
  {
    id: 'ann2',
    title: "New Library Timings",
    content: "The library will now be open until 10:00 PM on weekdays to support students during the exam season.",
    targetRole: "student",
    authorId: "admin-1",
    date: new Date().toISOString()
  },
  {
    id: 'ann3',
    title: "Annual Sports Meet 2026",
    content: "Registrations are now open for the annual sports meet. Contact the physical education department for more info.",
    targetRole: "all",
    authorId: "admin-1",
    date: new Date(Date.now() - 172800000).toISOString()
  }
];
