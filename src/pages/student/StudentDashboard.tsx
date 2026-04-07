import React, { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { StudentData, Attendance, Result, Announcement, Subject } from '../../types';
import { MOCK_STUDENTS, MOCK_ATTENDANCE, MOCK_RESULTS, MOCK_ANNOUNCEMENTS, MOCK_SUBJECTS } from '../../data/mockData';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell 
} from 'recharts';
import { 
  Users, BookOpen, Clock, Calendar, FileText, Bell, LogOut, DollarSign, ArrowRight, GraduationCap, Search, Plus, Download
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { motion } from 'motion/react';
import { format } from 'date-fns';
import { toast } from 'sonner';

export default function StudentDashboard() {
  const { profile, logout } = useAuth();
  const [studentData, setStudentData] = useState<StudentData | null>(null);
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [results, setResults] = useState<Result[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!profile) return;

    // Simulate data loading
    setTimeout(() => {
      const sData = MOCK_STUDENTS.find(s => s.uid === profile.uid);
      setStudentData(sData || null);
      setAttendance(MOCK_ATTENDANCE.filter(a => a.studentId === profile.uid));
      setResults(MOCK_RESULTS.filter(r => r.studentId === profile.uid));
      setAnnouncements(MOCK_ANNOUNCEMENTS.filter(ann => ann.targetRole === 'all' || ann.targetRole === 'student'));
      setSubjects(MOCK_SUBJECTS);
      setLoading(false);
    }, 500);
  }, [profile]);

  const filteredResults = results.filter(res => {
    const sub = subjects.find(s => s.id === res.subjectId);
    return sub?.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
           sub?.code.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const attendanceData = subjects.map(sub => {
    const subAttendance = attendance.filter(a => a.subjectId === sub.id);
    const present = subAttendance.filter(a => a.status === 'P').length;
    const total = subAttendance.length;
    const percentage = total > 0 ? (present / total) * 100 : 0;
    return { name: sub.code, percentage: Math.round(percentage) };
  }).filter(d => d.percentage > 0 || studentData?.enrolledSubjects.includes(d.name));

  const handleDownloadReport = () => {
    toast.promise(
      new Promise((resolve) => setTimeout(resolve, 1500)),
      {
        loading: 'Generating academic report...',
        success: 'Report downloaded successfully!',
        error: 'Failed to generate report',
      }
    );
  };

  const handleRequestLeave = () => {
    toast.info("Opening Leave Request form... (Static Demo)");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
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
        {/* Welcome Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Welcome back, {profile?.name.split(' ')[0]}!</h2>
            <p className="text-muted-foreground">Here's what's happening with your academics today.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <Calendar className="mr-2 h-4 w-4" />
              View Timetable
            </Button>
            <Button size="sm" onClick={handleDownloadReport}>
              <FileText className="mr-2 h-4 w-4" />
              Download Report
            </Button>
          </div>
        </div>

        {/* Stats Grid */}
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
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
            { icon: Users, label: "Attendance", value: `${studentData?.attendancePercentage || 0}%`, color: "text-blue-600", bg: "bg-blue-100" },
            { icon: BookOpen, label: "Subjects", value: studentData?.enrolledSubjects.length || 0, color: "text-purple-600", bg: "bg-purple-100" },
            { icon: DollarSign, label: "Pending Fees", value: "$450", color: "text-orange-600", bg: "bg-orange-100" },
            { icon: Clock, label: "Next Exam", value: "12 Days", color: "text-green-600", bg: "bg-green-100" }
          ].map((stat, i) => (
            <motion.div
              key={i}
              variants={{
                hidden: { opacity: 0, y: 20 },
                visible: { opacity: 1, y: 0 }
              }}
              whileHover={{ scale: 1.02, transition: { duration: 0.2 } }}
            >
              <Card className="cursor-default hover:shadow-md transition-shadow duration-300">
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

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Attendance Chart */}
          <motion.div 
            className="lg:col-span-2"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card className="hover:shadow-lg transition-shadow duration-500">
              <CardHeader>
                <CardTitle>Subject-wise Attendance</CardTitle>
                <CardDescription>Visual breakdown of your presence in classes</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={attendanceData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip 
                      cursor={{ fill: 'rgba(0,0,0,0.05)' }}
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}
                    />
                    <Bar dataKey="percentage" radius={[6, 6, 0, 0]} animationDuration={1500}>
                      {attendanceData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.percentage < 75 ? '#ef4444' : '#3b82f6'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>

          {/* Announcements */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
          >
            <Card className="hover:shadow-lg transition-shadow duration-500">
              <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <div>
                  <CardTitle>Announcements</CardTitle>
                  <CardDescription>Latest updates from college</CardDescription>
                </div>
                <Bell className="h-4 w-4 text-muted-foreground animate-bounce" />
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[300px] pr-4">
                  <div className="space-y-4">
                    {announcements.length > 0 ? announcements.map((ann, i) => (
                      <motion.div 
                        key={ann.id} 
                        className="border-b last:border-0 pb-4 last:pb-0 group cursor-pointer"
                        whileHover={{ x: 5 }}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <h4 className="font-semibold text-sm group-hover:text-primary transition-colors">{ann.title}</h4>
                          <span className="text-[10px] text-muted-foreground">{format(new Date(ann.date), 'MMM d')}</span>
                        </div>
                        <p className="text-xs text-muted-foreground line-clamp-2">{ann.content}</p>
                      </motion.div>
                    )) : (
                      <p className="text-sm text-muted-foreground text-center py-8">No announcements yet.</p>
                    )}
                  </div>
                </ScrollArea>
                <Button variant="ghost" className="w-full mt-4 text-xs group">
                  View All Announcements <ArrowRight className="ml-2 h-3 w-3 group-hover:translate-x-1 transition-transform" />
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Results Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Card className="hover:shadow-lg transition-shadow duration-500 overflow-hidden">
            <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <CardTitle>Recent Exam Results</CardTitle>
                <CardDescription>Your performance in the latest assessments</CardDescription>
              </div>
              <div className="relative w-full sm:w-[250px]">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Search subjects..." 
                  className="pl-9 h-9"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Subject</TableHead>
                    <TableHead>Exam Type</TableHead>
                    <TableHead>Marks</TableHead>
                    <TableHead>Grade</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredResults.length > 0 ? filteredResults.map((res, i) => {
                    const sub = subjects.find(s => s.id === res.subjectId);
                    return (
                      <motion.tr 
                        key={res.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.7 + i * 0.05 }}
                        className="group hover:bg-slate-50/80 transition-colors"
                      >
                        <TableCell className="font-medium">{sub?.name || res.subjectId}</TableCell>
                        <TableCell>{res.examType}</TableCell>
                        <TableCell>{res.marks}/{res.maxMarks}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="font-mono group-hover:border-primary transition-colors">{res.grade}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge className={res.marks / res.maxMarks >= 0.4 ? "bg-green-100 text-green-700 hover:bg-green-100" : "bg-red-100 text-red-700 hover:bg-red-100"}>
                            {res.marks / res.maxMarks >= 0.4 ? "Pass" : "Fail"}
                          </Badge>
                        </TableCell>
                      </motion.tr>
                    );
                  }) : (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No results found matching your search.</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </motion.div>

        {/* Floating Action Button */}
        <motion.div 
          className="fixed bottom-8 right-8 z-50"
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 20, delay: 1 }}
        >
          <Button 
            size="lg" 
            className="rounded-full h-14 w-14 shadow-2xl hover:scale-110 transition-transform"
            onClick={handleRequestLeave}
          >
            <Plus className="h-6 w-6" />
          </Button>
        </motion.div>
      </main>
    </div>
  );
}
