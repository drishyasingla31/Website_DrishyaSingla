import React, { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { TeacherData } from '../../types';
import { MOCK_TEACHERS, MOCK_USERS, MOCK_STUDENTS } from '../../data/mockData';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Users, UserCheck, DollarSign, BarChart3, Settings, LogOut, GraduationCap, Plus, MoreVertical, Trash2
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart as RePieChart, Pie, Cell 
} from 'recharts';
import { motion } from 'motion/react';
import { toast } from 'sonner';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function AdminDashboard() {
  const { profile, logout } = useAuth();
  const [teachers, setTeachers] = useState<(TeacherData & { name: string, email: string })[]>([]);
  const [studentsCount, setStudentsCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    setLoading(true);
    setTimeout(() => {
      const combinedTeachers = MOCK_TEACHERS.map(tData => {
        const uData = MOCK_USERS.find(u => u.uid === tData.uid);
        return {
          ...tData,
          name: uData?.name || 'Unknown',
          email: uData?.email || 'N/A'
        };
      });
      
      setTeachers(combinedTeachers);
      setStudentsCount(MOCK_STUDENTS.length);
      setLoading(false);
    }, 500);
  };

  const handleDeleteTeacher = (uid: string) => {
    setTeachers(prev => prev.filter(t => t.uid !== uid));
    toast.success("Teacher record removed successfully");
  };

  const handleAddTeacher = () => {
    toast.info("Opening Add Teacher dialog... (Static Demo)");
  };

  const deptData = [
    { name: 'CS', students: 450, teachers: 12 },
    { name: 'ME', students: 320, teachers: 8 },
    { name: 'EE', students: 280, teachers: 10 },
    { name: 'CE', students: 210, teachers: 6 },
  ];

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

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
          <span className="text-xl font-bold">EduNexus Admin</span>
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
            <h2 className="text-3xl font-bold tracking-tight">College Analytics</h2>
            <p className="text-muted-foreground">Comprehensive overview of college performance and resources.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline">
              <Settings className="mr-2 h-4 w-4" />
              System Settings
            </Button>
            <Button onClick={handleAddTeacher}>
              <Plus className="mr-2 h-4 w-4" />
              Add Teacher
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
            { label: "Total Students", value: studentsCount, icon: Users, color: "text-blue-600", bg: "bg-blue-100" },
            { label: "Total Teachers", value: teachers.length, icon: UserCheck, color: "text-green-600", bg: "bg-green-100" },
            { label: "Avg. Attendance", value: "82%", icon: BarChart3, color: "text-purple-600", bg: "bg-purple-100" },
            { label: "Fees Collected", value: "$125,400", icon: DollarSign, color: "text-orange-600", bg: "bg-orange-100" }
          ].map((stat, i) => (
            <motion.div
              key={i}
              variants={{
                hidden: { opacity: 0, y: 20 },
                visible: { opacity: 1, y: 0 }
              }}
              whileHover={{ scale: 1.05, transition: { duration: 0.2 } }}
            >
              <Card className="hover:shadow-lg transition-shadow border-none shadow-sm">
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

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Department Distribution */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card className="border-none shadow-sm hover:shadow-md transition-shadow">
              <CardHeader>
                <CardTitle>Department-wise Students</CardTitle>
                <CardDescription>Number of students enrolled in each department</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={deptData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip 
                      cursor={{ fill: 'rgba(0,0,0,0.05)' }}
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}
                    />
                    <Bar dataKey="students" fill="#3b82f6" radius={[6, 6, 0, 0]} animationDuration={2000} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>

          {/* Student Distribution */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
          >
            <Card className="border-none shadow-sm hover:shadow-md transition-shadow">
              <CardHeader>
                <CardTitle>Student Distribution</CardTitle>
                <CardDescription>Breakdown of students by department</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px] flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <RePieChart>
                    <Pie
                      data={deptData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="students"
                      animationDuration={1500}
                    >
                      {deptData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}
                    />
                  </RePieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Teacher Management */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Card className="border-none shadow-sm hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle>Teacher Management</CardTitle>
              <CardDescription>Manage teacher accounts and subject assignments</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Teacher Name</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Subjects</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {teachers.map((teacher, i) => (
                    <motion.tr 
                      key={teacher.uid}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.7 + i * 0.05 }}
                      className="group hover:bg-slate-50/80 transition-colors"
                    >
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="bg-slate-100 p-2 rounded-full group-hover:bg-primary/10 transition-colors">
                            <UserCheck className="h-4 w-4 text-slate-600 group-hover:text-primary transition-colors" />
                          </div>
                          <div>
                            <p className="font-medium group-hover:text-primary transition-colors">{teacher.name}</p>
                            <p className="text-xs text-muted-foreground">{teacher.email}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{teacher.department}</TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {teacher.assignedSubjects.map((sub, i) => (
                            <Badge key={i} variant="outline" className="text-[10px] bg-white">{sub}</Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className="bg-green-100 text-green-700 hover:bg-green-100 border-none">Active</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="group-hover:text-primary transition-colors">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem className="cursor-pointer">
                              <Settings className="mr-2 h-4 w-4" /> Edit Profile
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              className="text-red-600 cursor-pointer"
                              onClick={() => handleDeleteTeacher(teacher.uid)}
                            >
                              <Trash2 className="mr-2 h-4 w-4" /> Remove Teacher
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </motion.tr>
                  ))}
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
          <Button size="lg" className="rounded-full h-14 w-14 shadow-2xl hover:scale-110 transition-transform bg-primary">
            <Plus className="h-6 w-6" />
          </Button>
        </motion.div>
      </main>
    </div>
  );
}
