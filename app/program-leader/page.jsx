"use client"

import { useState, useEffect } from "react"
import { Button } from "../../components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card"
import { Input } from "../../components/ui/input"
import { Label } from "../../components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select"
import { useToast } from "../../hooks/use-toast"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../components/ui/tabs"
import { Badge } from "../../components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "../../components/ui/alert-dialog"
import { PlusIcon, EditIcon, TrashIcon, UsersIcon, BookOpenIcon, GraduationCapIcon, TrendingUpIcon } from "lucide-react"

export default function ProgramLeaderDashboard() {
  const [user, setUser] = useState(null)
  const [courses, setCourses] = useState([])
  const [lecturers, setLecturers] = useState([])
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(false)
  const [courseForm, setCourseForm] = useState({
    name: "",
    code: "",
    totalStudents: "",
    lecturerId: "",
  })
  const [editingCourse, setEditingCourse] = useState(null)
  const [searchTerm, setSearchTerm] = useState("")
  const { toast } = useToast()

  useEffect(() => {
    const userData = localStorage.getItem("user")
    const token = localStorage.getItem("token")

    if (!userData || !token) {
      window.location.href = "/"
      return
    }

    const parsedUser = JSON.parse(userData)
    if (parsedUser.role !== "program_leader") {
      window.location.href = "/"
      return
    }

    setUser(parsedUser)
    fetchCourses(token)
    fetchLecturers(token)
    fetchReports(token)
  }, [])

  const fetchCourses = async (token) => {
    try {
      const response = await fetch("/api/courses", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      const data = await response.json()
      if (response.ok) {
        setCourses(data.courses)
      }
    } catch (error) {
      console.error("Error fetching courses:", error)
    }
  }

  const fetchLecturers = async (token) => {
    try {
      const response = await fetch("/api/lecturers", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      const data = await response.json()
      if (response.ok) {
        setLecturers(data.lecturers)
      }
    } catch (error) {
      console.error("Error fetching lecturers:", error)
    }
  }

  const fetchReports = async (token) => {
    try {
      const response = await fetch("/api/reports", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      const data = await response.json()
      if (response.ok) {
        setReports(data.reports)
      }
    } catch (error) {
      console.error("Error fetching reports:", error)
    }
  }

  const handleInputChange = (e) => {
    setCourseForm({
      ...courseForm,
      [e.target.name]: e.target.value,
    })
  }

  const handleLecturerSelect = (lecturerId) => {
    setCourseForm({
      ...courseForm,
      lecturerId: Number.parseInt(lecturerId),
    })
  }

  const handleCreateCourse = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const token = localStorage.getItem("token")
      const response = await fetch("/api/courses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...courseForm,
          totalStudents: Number.parseInt(courseForm.totalStudents),
        }),
      })

      const data = await response.json()

      if (response.ok) {
        toast({
          title: "Success",
          description: "Course created successfully!",
        })
        setCourseForm({
          name: "",
          code: "",
          totalStudents: "",
          lecturerId: "",
        })
        fetchCourses(token)
      } else {
        toast({
          title: "Error",
          description: data.error,
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleEditCourse = async (e) => {
    e.preventDefault()
    if (!editingCourse) return

    setLoading(true)

    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`/api/courses/${editingCourse.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...courseForm,
          totalStudents: Number.parseInt(courseForm.totalStudents),
        }),
      })

      const data = await response.json()

      if (response.ok) {
        toast({
          title: "Success",
          description: "Course updated successfully!",
        })
        setEditingCourse(null)
        setCourseForm({
          name: "",
          code: "",
          totalStudents: "",
          lecturerId: "",
        })
        fetchCourses(token)
      } else {
        toast({
          title: "Error",
          description: data.error,
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteCourse = async (courseId) => {
    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`/api/courses/${courseId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      const data = await response.json()

      if (response.ok) {
        toast({
          title: "Success",
          description: "Course deleted successfully!",
        })
        fetchCourses(token)
      } else {
        toast({
          title: "Error",
          description: data.error,
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      })
    }
  }

  const startEditCourse = (course) => {
    setEditingCourse(course)
    setCourseForm({
      name: course.name,
      code: course.code,
      totalStudents: course.totalStudents.toString(),
      lecturerId: course.lecturerId.toString(),
    })
  }

  const handleLogout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("user")
    window.location.href = "/"
  }

  const getLecturerName = (lecturerId) => {
    const lecturer = lecturers.find((l) => l.id === lecturerId)
    return lecturer ? lecturer.name : "Unassigned"
  }

  const filteredCourses = courses.filter(
    (course) =>
      course.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      getLecturerName(course.lecturerId)?.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  if (!user) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div>
              <h1 className="text-xl font-semibold text-gray-900">LUCT Faculty System</h1>
              <p className="text-sm text-gray-600">Program Leader Dashboard</p>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-700">Welcome, {user.name}</span>
              <Button variant="outline" onClick={handleLogout}>
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="courses" className="space-y-6">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="courses">Courses</TabsTrigger>
            <TabsTrigger value="reports">Reports</TabsTrigger>
            <TabsTrigger value="monitoring">Monitoring</TabsTrigger>
            <TabsTrigger value="classes">Classes</TabsTrigger>
            <TabsTrigger value="lecturers">Lecturers</TabsTrigger>
            <TabsTrigger value="rating">Rating</TabsTrigger>
          </TabsList>

          {/* Courses Tab */}
          <TabsContent value="courses">
            <div className="space-y-6">
              {/* Course Management Header */}
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Course Management</h2>
                  <p className="text-gray-600">Add, assign, and manage course modules</p>
                </div>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button className="bg-green-600 hover:bg-green-700">
                      <PlusIcon className="h-4 w-4 mr-2" />
                      Add Course
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Create New Course</DialogTitle>
                      <DialogDescription>Add a new course to the program</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleCreateCourse} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="name">Course Name</Label>
                        <Input
                          id="name"
                          name="name"
                          value={courseForm.name}
                          onChange={handleInputChange}
                          required
                          placeholder="e.g., Web Design"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="code">Course Code</Label>
                        <Input
                          id="code"
                          name="code"
                          value={courseForm.code}
                          onChange={handleInputChange}
                          required
                          placeholder="e.g., BIWD2110"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="totalStudents">Total Students</Label>
                        <Input
                          id="totalStudents"
                          name="totalStudents"
                          type="number"
                          value={courseForm.totalStudents}
                          onChange={handleInputChange}
                          required
                          min="1"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="lecturer">Assign Lecturer</Label>
                        <Select onValueChange={handleLecturerSelect}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a lecturer" />
                          </SelectTrigger>
                          <SelectContent>
                            {lecturers.map((lecturer) => (
                              <SelectItem key={lecturer.id} value={lecturer.id.toString()}>
                                {lecturer.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <Button type="submit" className="w-full" disabled={loading}>
                        {loading ? "Creating..." : "Create Course"}
                      </Button>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>

              {/* Search */}
              <div className="max-w-md">
                <Input
                  placeholder="Search courses, codes, or lecturers..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              {/* Courses Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredCourses.map((course) => (
                  <Card key={course.id} className="border-l-4 border-l-green-500">
                    <CardContent className="pt-6">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="font-semibold text-lg">{course.name}</h3>
                          <p className="text-sm text-gray-600">{course.code}</p>
                        </div>
                        <div className="flex space-x-2">
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button variant="outline" size="sm" onClick={() => startEditCourse(course)}>
                                <EditIcon className="h-4 w-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>Edit Course</DialogTitle>
                                <DialogDescription>Update course information</DialogDescription>
                              </DialogHeader>
                              <form onSubmit={handleEditCourse} className="space-y-4">
                                <div className="space-y-2">
                                  <Label htmlFor="edit-name">Course Name</Label>
                                  <Input
                                    id="edit-name"
                                    name="name"
                                    value={courseForm.name}
                                    onChange={handleInputChange}
                                    required
                                  />
                                </div>
                                <div className="space-y-2">
                                  <Label htmlFor="edit-code">Course Code</Label>
                                  <Input
                                    id="edit-code"
                                    name="code"
                                    value={courseForm.code}
                                    onChange={handleInputChange}
                                    required
                                  />
                                </div>
                                <div className="space-y-2">
                                  <Label htmlFor="edit-totalStudents">Total Students</Label>
                                  <Input
                                    id="edit-totalStudents"
                                    name="totalStudents"
                                    type="number"
                                    value={courseForm.totalStudents}
                                    onChange={handleInputChange}
                                    required
                                    min="1"
                                  />
                                </div>
                                <div className="space-y-2">
                                  <Label htmlFor="edit-lecturer">Assign Lecturer</Label>
                                  <Select value={courseForm.lecturerId} onValueChange={handleLecturerSelect}>
                                    <SelectTrigger>
                                      <SelectValue placeholder="Select a lecturer" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {lecturers.map((lecturer) => (
                                        <SelectItem key={lecturer.id} value={lecturer.id.toString()}>
                                          {lecturer.name}
                                        </SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                </div>
                                <Button type="submit" className="w-full" disabled={loading}>
                                  {loading ? "Updating..." : "Update Course"}
                                </Button>
                              </form>
                            </DialogContent>
                          </Dialog>

                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="outline"
                                size="sm"
                                className="text-red-600 hover:text-red-700 bg-transparent"
                              >
                                <TrashIcon className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete Course</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to delete "{course.name}"? This action cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleDeleteCourse(course.id)}
                                  className="bg-red-600 hover:bg-red-700"
                                >
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center space-x-2">
                          <UsersIcon className="h-4 w-4 text-gray-500" />
                          <span className="text-sm">{course.totalStudents} students</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <GraduationCapIcon className="h-4 w-4 text-gray-500" />
                          <span className="text-sm">{getLecturerName(course.lecturerId)}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <BookOpenIcon className="h-4 w-4 text-gray-500" />
                          <span className="text-sm">{course.faculty}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </TabsContent>

          {/* Reports Tab */}
          <TabsContent value="reports">
            <Card>
              <CardHeader>
                <CardTitle>Reports from Principal Lecturers</CardTitle>
                <CardDescription>View reports and feedback from Principal Lecturers</CardDescription>
              </CardHeader>
              <CardContent>
                {reports.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No reports available.</p>
                ) : (
                  <div className="space-y-4">
                    {reports.map((report) => (
                      <Card key={report.id} className="border-l-4 border-l-orange-500">
                        <CardContent className="pt-6">
                          <div className="flex justify-between items-start mb-4">
                            <div>
                              <h3 className="font-semibold text-lg">{report.courseName}</h3>
                              <p className="text-sm text-gray-600">
                                {report.courseCode} - {report.lecturerName}
                              </p>
                            </div>
                            <div className="flex items-center space-x-2">
                              {report.status && (
                                <Badge
                                  className={
                                    report.status === "approved"
                                      ? "bg-green-100 text-green-800"
                                      : report.status === "rejected"
                                        ? "bg-red-100 text-red-800"
                                        : "bg-blue-100 text-blue-800"
                                  }
                                >
                                  {report.status}
                                </Badge>
                              )}
                              <Badge variant="outline">{report.weekOfReporting}</Badge>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                            <div>
                              <p className="text-sm font-medium">Date</p>
                              <p className="text-sm text-gray-600">{report.dateOfLecture}</p>
                            </div>
                            <div>
                              <p className="text-sm font-medium">Attendance</p>
                              <p className="text-sm text-gray-600">
                                {report.actualStudentsPresent}/{report.totalRegisteredStudents}
                              </p>
                            </div>
                            <div>
                              <p className="text-sm font-medium">Venue</p>
                              <p className="text-sm text-gray-600">{report.venue}</p>
                            </div>
                            <div>
                              <p className="text-sm font-medium">Time</p>
                              <p className="text-sm text-gray-600">{report.scheduledTime}</p>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <p>
                              <strong>Topic:</strong> {report.topicTaught}
                            </p>
                            <p>
                              <strong>Learning Outcomes:</strong> {report.learningOutcomes}
                            </p>
                            <p>
                              <strong>Recommendations:</strong> {report.recommendations}
                            </p>
                          </div>

                          {report.reviewedBy && (
                            <div className="mt-4 p-3 bg-blue-50 rounded">
                              <p className="text-sm">
                                <strong>Reviewed:</strong> {new Date(report.reviewedAt).toLocaleDateString()}
                              </p>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Monitoring Tab */}
          <TabsContent value="monitoring">
            <Card>
              <CardHeader>
                <CardTitle>Program Monitoring</CardTitle>
                <CardDescription>Monitor overall program performance and statistics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-center">
                        <h3 className="text-3xl font-bold text-green-600">{courses.length}</h3>
                        <p className="text-sm text-gray-600">Total Courses</p>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-center">
                        <h3 className="text-3xl font-bold text-blue-600">{lecturers.length}</h3>
                        <p className="text-sm text-gray-600">Active Lecturers</p>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-center">
                        <h3 className="text-3xl font-bold text-purple-600">
                          {courses.reduce((sum, course) => sum + course.totalStudents, 0)}
                        </h3>
                        <p className="text-sm text-gray-600">Total Students</p>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-center">
                        <h3 className="text-3xl font-bold text-orange-600">{reports.length}</h3>
                        <p className="text-sm text-gray-600">Total Reports</p>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Classes Tab */}
          <TabsContent value="classes">
            <Card>
              <CardHeader>
                <CardTitle>Class Overview</CardTitle>
                <CardDescription>Overview of all classes and their performance</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {courses.map((course) => {
                    const courseReports = reports.filter((r) => r.courseName === course.name)
                    const avgAttendance =
                      courseReports.length > 0
                        ? Math.round(
                            courseReports.reduce(
                              (sum, report) => sum + Number.parseInt(report.actualStudentsPresent || 0),
                              0,
                            ) / courseReports.length,
                          )
                        : 0

                    return (
                      <Card key={course.id} className="border-l-4 border-l-indigo-500">
                        <CardContent className="pt-6">
                          <div className="flex justify-between items-start mb-4">
                            <div>
                              <h3 className="font-semibold text-lg">{course.name}</h3>
                              <p className="text-sm text-gray-600">
                                {course.code} - {getLecturerName(course.lecturerId)}
                              </p>
                            </div>
                            <div className="flex items-center space-x-4">
                              <Badge variant="outline">{courseReports.length} reports</Badge>
                              <div className="flex items-center space-x-2">
                                <TrendingUpIcon className="h-4 w-4 text-green-500" />
                                <span className="text-sm font-medium">{avgAttendance}% avg attendance</span>
                              </div>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div>
                              <p className="text-sm font-medium">Total Students</p>
                              <p className="text-sm text-gray-600">{course.totalStudents}</p>
                            </div>
                            <div>
                              <p className="text-sm font-medium">Reports Submitted</p>
                              <p className="text-sm text-gray-600">{courseReports.length}</p>
                            </div>
                            <div>
                              <p className="text-sm font-medium">Approved Reports</p>
                              <p className="text-sm text-gray-600">
                                {courseReports.filter((r) => r.status === "approved").length}
                              </p>
                            </div>
                            <div>
                              <p className="text-sm font-medium">Pending Review</p>
                              <p className="text-sm text-gray-600">
                                {courseReports.filter((r) => !r.status || r.status === "pending").length}
                              </p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Lecturers Tab */}
          <TabsContent value="lecturers">
            <Card>
              <CardHeader>
                <CardTitle>Lecturer Management</CardTitle>
                <CardDescription>View and manage lecturer assignments</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {lecturers.map((lecturer) => {
                    const lecturerCourses = courses.filter((c) => c.lecturerId === lecturer.id)
                    const lecturerReports = reports.filter((r) => r.lecturerId === lecturer.id)

                    return (
                      <Card key={lecturer.id}>
                        <CardContent className="pt-6">
                          <h3 className="font-semibold text-lg mb-2">{lecturer.name}</h3>
                          <p className="text-sm text-gray-600 mb-4">{lecturer.email}</p>

                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-sm">Courses Assigned:</span>
                              <Badge variant="secondary">{lecturerCourses.length}</Badge>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-sm">Reports Submitted:</span>
                              <Badge variant="secondary">{lecturerReports.length}</Badge>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-sm">Faculty:</span>
                              <span className="text-sm text-gray-600">{lecturer.faculty}</span>
                            </div>
                          </div>

                          {lecturerCourses.length > 0 && (
                            <div className="mt-4">
                              <p className="text-sm font-medium mb-2">Assigned Courses:</p>
                              <div className="space-y-1">
                                {lecturerCourses.map((course) => (
                                  <p key={course.id} className="text-xs text-gray-600">
                                    {course.code} - {course.name}
                                  </p>
                                ))}
                              </div>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Rating Tab */}
          <TabsContent value="rating">
            <Card>
              <CardHeader>
                <CardTitle>Performance Rating</CardTitle>
                <CardDescription>Rate and evaluate overall program performance</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <p className="text-gray-500">Rating system coming soon...</p>
                  <p className="text-sm text-gray-400 mt-2">
                    This feature will allow you to rate program performance and lecturer effectiveness.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
