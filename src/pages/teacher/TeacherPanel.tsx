import React, { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { StudentData, UserProfile, Subject } from '../../types';
import { MOCK_STUDENTS, MOCK_USERS, MOCK_SUBJECTS } from '../../data/mockData';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Users, BookOpen, CheckCircle, FileUp, Search, Plus, Edit, Trash2, LogOut, GraduationCap, Filter, Save
} from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner';

export default function TeacherPanel() {
  const { profile, logout } = useAuth();
  const [students, setStudents] = useState<(StudentData & { name: string, email: string })[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [deptFilter, setDeptFilter] = useState<string>('all');
  
  // Attendance State
  const [selectedSubject, setSelectedSubject] = useState<string>('');
  const [attendanceDate, setAttendanceDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [attendanceRecords, setAttendanceRecords] = useState<Record<string, 'P' | 'A' | 'L'>>({});

  // Result State
  const [resultSubject, setResultSubject] = useState<string>('');
  const [examType, setExamType] = useState<string>('Mid-Term');
  const [marks, setMarks] = useState<Record<string, number>>({});

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    setLoading(true);
    setTimeout(() => {
      const combinedStudents = MOCK_STUDENTS.map(sData => {
        const uData = MOCK_USERS.find(u => u.uid === sData.uid);
        return {
          ...sData,
          name: uData?.name || 'Unknown',
          email: uData?.email || 'N/A'
        };
      });
      
      setStudents(combinedStudents);
      setSubjects(MOCK_SUBJECTS);
      setLoading(false);
    }, 500);
  };

  const handleDeleteStudent = (uid: string) => {
    setStudents(prev => prev.filter(s => s.uid !== uid));
    toast.success("Student record deleted");
  };

  const handleMarkAttendance = () => {
    if (!selectedSubject) {
      toast.error("Please select a subject");
      return;
    }
    
    // Simulate updating attendance percentages
    setStudents(prev => prev.map(s => {
      if (attendanceRecords[s.uid]) {
        const isPresent = attendanceRecords[s.uid] === 'P';
        const currentAtt = s.attendancePercentage;
        // Just a dummy calculation to show change
        const newAtt = isPresent 
          ? Math.min(100, currentAtt + 0.5) 
          : Math.max(0, currentAtt - 0.5);
        return { ...s, attendancePercentage: parseFloat(newAtt.toFixed(1)) };
      }
      return s;
    }));

    toast.success("Attendance marked and percentages updated!");
    setAttendanceRecords({});
  };

  const handleUploadResults = () => {
    if (!resultSubject) {
      toast.error("Please select a subject");
      return;
    }
    
    // Simulate updating CGPA based on new marks
    setStudents(prev => prev.map(s => {
      if (marks[s.uid]) {
        const newMark = marks[s.uid];
        const currentCgpa = s.cgpa;
        const gradePoint = newMark / 25; // Simple 100 -> 4.0 conversion
        const newCgpa = (currentCgpa * 5 + gradePoint) / 6; // Weighted average
        return { ...s, cgpa: parseFloat(newCgpa.toFixed(2)) };
      }
      return s;
    }));

    toast.success("Results published and CGPAs updated!");
    setMarks({});
  };

  const filteredStudents = students.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         s.rollNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDept = deptFilter === 'all' || s.department === deptFilter;
    return matchesSearch && matchesDept;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b px-8 py-4 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <GraduationCap className="h-8 w-8 text-primary" />
          <span className="text-xl font-bold">EduNexus</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right hidden md:block">
            <p className="text-sm font-medium">{profile?.name}</p>
            <p className="text-xs text-muted-foreground uppercase tracking-wider">{profile?.role}</p>
          </div>
          <Button variant="ghost" size="icon" onClick={logout}>
            <LogOut className="h-5 w-5 text-muted-foreground" />
          </Button>
        </div>
      </header>

      <main className="flex-1 p-8 max-w-7xl mx-auto w-full space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Teacher Panel</h2>
            <p className="text-muted-foreground">Manage your students, attendance, and results.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline">
              <Plus className="mr-2 h-4 w-4" />
              Add Student
            </Button>
          </div>
        </div>

        {/* Stats */}
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-4 gap-4"
          initial="hidden"
          animate="visible"
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: {
                staggerChildren: 0.1
              }
            }
          }}
        >
          {[
            { label: "Total Students", value: students.length, icon: Users, color: "text-blue-600", bg: "bg-blue-100" },
            { label: "Avg. Attendance", value: "84%", icon: CheckCircle, color: "text-green-600", bg: "bg-green-100" },
            { label: "Subjects Assigned", value: "4", icon: BookOpen, color: "text-purple-600", bg: "bg-purple-100" },
            { label: "Pending Results", value: "2", icon: FileUp, color: "text-orange-600", bg: "bg-orange-100" }
          ].map((stat, i) => (
            <motion.div
              key={i}
              variants={{
                hidden: { opacity: 0, scale: 0.9 },
                visible: { opacity: 1, scale: 1 }
              }}
              whileHover={{ y: -5 }}
            >
              <Card className="hover:shadow-md transition-shadow">
                <CardContent className="p-6 flex items-center gap-4">
                  <div className={`${stat.bg} p-3 rounded-xl`}>
                    <stat.icon className={`h-6 w-6 ${stat.color}`} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
                    <p className="text-2xl font-bold">{stat.value}</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        <Tabs defaultValue="management" className="space-y-4">
          <TabsList className="grid w-full grid-cols-3 lg:w-[400px] bg-slate-100 p-1 rounded-xl">
            <TabsTrigger value="management" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm transition-all">Management</TabsTrigger>
            <TabsTrigger value="attendance" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm transition-all">Attendance</TabsTrigger>
            <TabsTrigger value="results" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm transition-all">Results</TabsTrigger>
          </TabsList>

          <TabsContent value="management" className="space-y-4 outline-none">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <Card className="border-none shadow-sm hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <CardTitle>Student Management</CardTitle>
                      <CardDescription>View and manage student records</CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="relative">
                        <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input 
                          placeholder="Search students..." 
                          className="pl-8 w-full sm:w-[250px] transition-all focus:w-[300px]" 
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                        />
                      </div>
                      <Select value={deptFilter} onValueChange={setDeptFilter}>
                        <SelectTrigger className="w-[150px]">
                          <SelectValue placeholder="Department" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Depts</SelectItem>
                          <SelectItem value="Computer Science">CS</SelectItem>
                          <SelectItem value="Mechanical Engineering">ME</SelectItem>
                          <SelectItem value="Electrical Engineering">EE</SelectItem>
                          <SelectItem value="Civil Engineering">CE</SelectItem>
                          <SelectItem value="Information Technology">IT</SelectItem>
                        </SelectContent>
                      </Select>
                      <Button variant="outline" size="icon" className="shrink-0">
                        <Filter className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Roll No.</TableHead>
                        <TableHead>Department</TableHead>
                        <TableHead>Attendance %</TableHead>
                        <TableHead>CGPA</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredStudents.map((student, i) => (
                        <motion.tr 
                          key={student.uid}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.03 }}
                          className="group hover:bg-slate-50/80 transition-colors"
                        >
                          <TableCell>
                            <div>
                              <p className="font-medium group-hover:text-primary transition-colors">{student.name}</p>
                              <p className="text-xs text-muted-foreground">{student.email}</p>
                            </div>
                          </TableCell>
                          <TableCell className="font-mono text-xs">{student.rollNumber}</TableCell>
                          <TableCell>{student.department}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <div className="w-16 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                                <motion.div 
                                  initial={{ width: 0 }}
                                  animate={{ width: `${student.attendancePercentage}%` }}
                                  transition={{ duration: 1, delay: 0.5 + i * 0.03 }}
                                  className={`h-full ${student.attendancePercentage < 75 ? 'bg-red-500' : 'bg-green-500'}`} 
                                />
                              </div>
                              <span className="text-xs font-medium">{student.attendancePercentage}%</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary" className="font-mono">{student.cgpa.toFixed(2)}</Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                              <Button variant="ghost" size="icon" className="h-8 w-8"><Edit className="h-4 w-4" /></Button>
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50"
                                onClick={() => handleDeleteStudent(student.uid)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </motion.tr>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </motion.div>
          </TabsContent>

          <TabsContent value="attendance" className="space-y-4 outline-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
            >
              <Card className="border-none shadow-sm">
                <CardHeader>
                  <CardTitle>Mark Attendance</CardTitle>
                  <CardDescription>Select subject and date to mark student presence</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex flex-wrap gap-4 items-end bg-slate-50 p-4 rounded-xl border border-slate-100">
                    <div className="space-y-2">
                      <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Subject</Label>
                      <Select onValueChange={setSelectedSubject}>
                        <SelectTrigger className="w-[220px] bg-white">
                          <SelectValue placeholder="Select Subject" />
                        </SelectTrigger>
                        <SelectContent>
                          {subjects.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Date</Label>
                      <Input 
                        type="date" 
                        className="w-[200px] bg-white" 
                        value={attendanceDate}
                        onChange={(e) => setAttendanceDate(e.target.value)}
                      />
                    </div>
                    <Button onClick={handleMarkAttendance} disabled={!selectedSubject} className="shadow-lg shadow-primary/20 transition-all active:scale-95">
                      <Save className="mr-2 h-4 w-4" />
                      Save Attendance
                    </Button>
                  </div>

                  <div className="rounded-xl border overflow-hidden">
                    <Table>
                      <TableHeader className="bg-slate-50">
                        <TableRow>
                          <TableHead>Student Name</TableHead>
                          <TableHead>Roll Number</TableHead>
                          <TableHead className="text-center">Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {students.map((student) => (
                          <TableRow key={student.uid} className="hover:bg-slate-50/50 transition-colors">
                            <TableCell className="font-medium">{student.name}</TableCell>
                            <TableCell className="font-mono text-xs">{student.rollNumber}</TableCell>
                            <TableCell>
                              <div className="flex justify-center gap-2">
                                {['P', 'A', 'L'].map((status) => (
                                  <Button
                                    key={status}
                                    variant={attendanceRecords[student.uid] === status ? 'default' : 'outline'}
                                    size="sm"
                                    className={`w-10 h-8 transition-all ${
                                      attendanceRecords[student.uid] === status 
                                        ? status === 'P' ? 'bg-green-600 hover:bg-green-700' : status === 'A' ? 'bg-red-600 hover:bg-red-700' : 'bg-amber-600 hover:bg-amber-700'
                                        : 'hover:border-primary hover:text-primary'
                                    }`}
                                    onClick={() => setAttendanceRecords(prev => ({ ...prev, [student.uid]: status as any }))}
                                  >
                                    {status}
                                  </Button>
                                ))}
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </TabsContent>

          <TabsContent value="results" className="space-y-4 outline-none">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
            >
              <Card className="border-none shadow-sm">
                <CardHeader>
                  <CardTitle>Upload Results</CardTitle>
                  <CardDescription>Enter marks for students for the selected exam</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex flex-wrap gap-4 items-end bg-slate-50 p-4 rounded-xl border border-slate-100">
                    <div className="space-y-2">
                      <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Subject</Label>
                      <Select onValueChange={setResultSubject}>
                        <SelectTrigger className="w-[220px] bg-white">
                          <SelectValue placeholder="Select Subject" />
                        </SelectTrigger>
                        <SelectContent>
                          {subjects.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Exam Type</Label>
                      <Select defaultValue="Mid-Term" onValueChange={setExamType}>
                        <SelectTrigger className="w-[200px] bg-white">
                          <SelectValue placeholder="Exam Type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Mid-Term">Mid-Term</SelectItem>
                          <SelectItem value="Finals">Finals</SelectItem>
                          <SelectItem value="Quiz">Quiz</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <Button onClick={handleUploadResults} disabled={!resultSubject} className="shadow-lg shadow-primary/20 transition-all active:scale-95">
                      <FileUp className="mr-2 h-4 w-4" />
                      Publish Results
                    </Button>
                  </div>

                  <div className="rounded-xl border overflow-hidden">
                    <Table>
                      <TableHeader className="bg-slate-50">
                        <TableRow>
                          <TableHead>Student Name</TableHead>
                          <TableHead>Roll Number</TableHead>
                          <TableHead className="w-[180px]">Marks (Out of 100)</TableHead>
                          <TableHead>Grade Preview</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {students.map((student) => {
                          const m = marks[student.uid] || 0;
                          const grade = m >= 90 ? 'A+' : m >= 80 ? 'A' : m >= 70 ? 'B' : m >= 60 ? 'C' : m >= 50 ? 'D' : 'F';
                          return (
                            <TableRow key={student.uid} className="hover:bg-slate-50/50 transition-colors">
                              <TableCell className="font-medium">{student.name}</TableCell>
                              <TableCell className="font-mono text-xs">{student.rollNumber}</TableCell>
                              <TableCell>
                                <div className="flex items-center gap-2">
                                  <Input 
                                    type="number" 
                                    max={100} 
                                    min={0}
                                    placeholder="0"
                                    className="h-8 focus:ring-primary"
                                    value={marks[student.uid] || ''}
                                    onChange={(e) => setMarks(prev => ({ ...prev, [student.uid]: parseInt(e.target.value) }))}
                                  />
                                  <span className="text-xs text-muted-foreground">/100</span>
                                </div>
                              </TableCell>
                              <TableCell>
                                <motion.div
                                  key={grade}
                                  initial={{ scale: 0.8, opacity: 0 }}
                                  animate={{ scale: 1, opacity: 1 }}
                                >
                                  <Badge variant={grade === 'F' ? 'destructive' : 'secondary'} className="w-10 justify-center">
                                    {grade}
                                  </Badge>
                                </motion.div>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
