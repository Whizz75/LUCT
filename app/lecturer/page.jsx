"use client"

import { useState, useEffect } from "react"
import { Button } from "../../components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card"
import { Input } from "../../components/ui/input"
import { Label } from "../../components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select"
import { Textarea } from "../../components/ui/textarea"
import { useToast } from "../../hooks/use-toast"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../components/ui/tabs"
import { Badge } from "../../components/ui/badge"
import { CalendarIcon, ClockIcon, UsersIcon, BookOpenIcon } from "lucide-react"

export default function LecturerDashboard() {
  const [user, setUser] = useState(null)
  const [courses, setCourses] = useState([])
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    facultyName: "Information Communication Technology",
    className: "",
    weekOfReporting: "",
    dateOfLecture: "",
    courseName: "",
    courseCode: "",
    lecturerName: "",
    actualStudentsPresent: "",
    totalRegisteredStudents: "",
    venue: "",
    scheduledTime: "",
    topicTaught: "",
    learningOutcomes: "",
    recommendations: "",
  })
  const { toast } = useToast()

  useEffect(() => {
    const userData = localStorage.getItem("user")
    const token = localStorage.getItem("token")

    if (!userData || !token) {
      window.location.href = "/"
      return
    }

    const parsedUser = JSON.parse(userData)
    if (parsedUser.role !== "lecturer") {
      window.location.href = "/"
      return
    }

    setUser(parsedUser)
    setFormData((prev) => ({
      ...prev,
      lecturerName: parsedUser.name,
      facultyName: parsedUser.faculty,
    }))

    fetchCourses(token)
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
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleCourseSelect = (courseId) => {
    const selectedCourse = courses.find((course) => course.id === Number.parseInt(courseId))
    if (selectedCourse) {
      setFormData({
        ...formData,
        courseName: selectedCourse.name,
        courseCode: selectedCourse.code,
        totalRegisteredStudents: selectedCourse.totalStudents.toString(),
      })
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const token = localStorage.getItem("token")
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (response.ok) {
        toast({
          title: "Success",
          description: "Report submitted successfully!",
        })

        // Reset form
        setFormData({
          facultyName: user.faculty,
          className: "",
          weekOfReporting: "",
          dateOfLecture: "",
          courseName: "",
          courseCode: "",
          lecturerName: user.name,
          actualStudentsPresent: "",
          totalRegisteredStudents: "",
          venue: "",
          scheduledTime: "",
          topicTaught: "",
          learningOutcomes: "",
          recommendations: "",
        })

        // Refresh reports
        fetchReports(token)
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

  const handleLogout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("user")
    window.location.href = "/"
  }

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
              <p className="text-sm text-gray-600">Lecturer Dashboard</p>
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
        <Tabs defaultValue="report" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="report">New Report</TabsTrigger>
            <TabsTrigger value="reports">My Reports</TabsTrigger>
            <TabsTrigger value="courses">My Courses</TabsTrigger>
            <TabsTrigger value="monitoring">Monitoring</TabsTrigger>
          </TabsList>

          {/* New Report Tab */}
          <TabsContent value="report">
            <Card>
              <CardHeader>
                <CardTitle className="text-2xl text-blue-900">Lecturer Reporting Form</CardTitle>
                <CardDescription>Submit your weekly class report with all required information</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Faculty Name */}
                    <div className="space-y-2">
                      <Label htmlFor="facultyName">Faculty Name</Label>
                      <Input
                        id="facultyName"
                        name="facultyName"
                        value={formData.facultyName}
                        onChange={handleInputChange}
                        required
                        readOnly
                        className="bg-gray-50"
                      />
                    </div>

                    {/* Class Name */}
                    <div className="space-y-2">
                      <Label htmlFor="className">Class Name</Label>
                      <Input
                        id="className"
                        name="className"
                        value={formData.className}
                        onChange={handleInputChange}
                        required
                        placeholder="e.g., BSc Software Engineering Year 2"
                      />
                    </div>

                    {/* Week of Reporting */}
                    <div className="space-y-2">
                      <Label htmlFor="weekOfReporting">Week of Reporting</Label>
                      <Input
                        id="weekOfReporting"
                        name="weekOfReporting"
                        value={formData.weekOfReporting}
                        onChange={handleInputChange}
                        required
                        placeholder="e.g., Week 6"
                      />
                    </div>

                    {/* Date of Lecture */}
                    <div className="space-y-2">
                      <Label htmlFor="dateOfLecture">Date of Lecture</Label>
                      <Input
                        id="dateOfLecture"
                        name="dateOfLecture"
                        type="date"
                        value={formData.dateOfLecture}
                        onChange={handleInputChange}
                        required
                      />
                    </div>

                    {/* Course Selection */}
                    <div className="space-y-2">
                      <Label htmlFor="course">Select Course</Label>
                      <Select onValueChange={handleCourseSelect}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a course" />
                        </SelectTrigger>
                        <SelectContent>
                          {courses.map((course) => (
                            <SelectItem key={course.id} value={course.id.toString()}>
                              {course.code} - {course.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Course Code */}
                    <div className="space-y-2">
                      <Label htmlFor="courseCode">Course Code</Label>
                      <Input
                        id="courseCode"
                        name="courseCode"
                        value={formData.courseCode}
                        onChange={handleInputChange}
                        required
                        readOnly
                        className="bg-gray-50"
                      />
                    </div>

                    {/* Lecturer Name */}
                    <div className="space-y-2">
                      <Label htmlFor="lecturerName">Lecturer's Name</Label>
                      <Input
                        id="lecturerName"
                        name="lecturerName"
                        value={formData.lecturerName}
                        onChange={handleInputChange}
                        required
                        readOnly
                        className="bg-gray-50"
                      />
                    </div>

                    {/* Actual Students Present */}
                    <div className="space-y-2">
                      <Label htmlFor="actualStudentsPresent">Actual Number of Students Present</Label>
                      <Input
                        id="actualStudentsPresent"
                        name="actualStudentsPresent"
                        type="number"
                        value={formData.actualStudentsPresent}
                        onChange={handleInputChange}
                        required
                        min="0"
                      />
                    </div>

                    {/* Total Registered Students */}
                    <div className="space-y-2">
                      <Label htmlFor="totalRegisteredStudents">Total Number of Registered Students</Label>
                      <Input
                        id="totalRegisteredStudents"
                        name="totalRegisteredStudents"
                        type="number"
                        value={formData.totalRegisteredStudents}
                        onChange={handleInputChange}
                        required
                        readOnly
                        className="bg-gray-50"
                      />
                    </div>

                    {/* Venue */}
                    <div className="space-y-2">
                      <Label htmlFor="venue">Venue of the Class</Label>
                      <Input
                        id="venue"
                        name="venue"
                        value={formData.venue}
                        onChange={handleInputChange}
                        required
                        placeholder="e.g., Room 101, Computer Lab A"
                      />
                    </div>

                    {/* Scheduled Time */}
                    <div className="space-y-2">
                      <Label htmlFor="scheduledTime">Scheduled Lecture Time</Label>
                      <Input
                        id="scheduledTime"
                        name="scheduledTime"
                        value={formData.scheduledTime}
                        onChange={handleInputChange}
                        required
                        placeholder="e.g., 09:00 - 11:00"
                      />
                    </div>
                  </div>

                  {/* Topic Taught */}
                  <div className="space-y-2">
                    <Label htmlFor="topicTaught">Topic Taught</Label>
                    <Textarea
                      id="topicTaught"
                      name="topicTaught"
                      value={formData.topicTaught}
                      onChange={handleInputChange}
                      required
                      placeholder="Describe the main topic covered in this lecture"
                      rows={3}
                    />
                  </div>

                  {/* Learning Outcomes */}
                  <div className="space-y-2">
                    <Label htmlFor="learningOutcomes">Learning Outcomes of the Topic</Label>
                    <Textarea
                      id="learningOutcomes"
                      name="learningOutcomes"
                      value={formData.learningOutcomes}
                      onChange={handleInputChange}
                      required
                      placeholder="List the learning outcomes achieved by students"
                      rows={4}
                    />
                  </div>

                  {/* Recommendations */}
                  <div className="space-y-2">
                    <Label htmlFor="recommendations">Lecturer's Recommendations</Label>
                    <Textarea
                      id="recommendations"
                      name="recommendations"
                      value={formData.recommendations}
                      onChange={handleInputChange}
                      required
                      placeholder="Any recommendations for improvement or follow-up actions"
                      rows={4}
                    />
                  </div>

                  <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700" disabled={loading}>
                    {loading ? "Submitting..." : "Submit Report"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          {/* My Reports Tab */}
          <TabsContent value="reports">
            <Card>
              <CardHeader>
                <CardTitle>My Reports</CardTitle>
                <CardDescription>View all your submitted reports</CardDescription>
              </CardHeader>
              <CardContent>
                {reports.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No reports submitted yet.</p>
                ) : (
                  <div className="space-y-4">
                    {reports.map((report) => (
                      <Card key={report.id} className="border-l-4 border-l-blue-500">
                        <CardContent className="pt-6">
                          <div className="flex justify-between items-start mb-4">
                            <div>
                              <h3 className="font-semibold text-lg">{report.courseName}</h3>
                              <p className="text-sm text-gray-600">{report.courseCode}</p>
                            </div>
                            <Badge variant="secondary">{report.weekOfReporting}</Badge>
                          </div>

                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                            <div className="flex items-center space-x-2">
                              <CalendarIcon className="h-4 w-4 text-gray-500" />
                              <span className="text-sm">{report.dateOfLecture}</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <ClockIcon className="h-4 w-4 text-gray-500" />
                              <span className="text-sm">{report.scheduledTime}</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <UsersIcon className="h-4 w-4 text-gray-500" />
                              <span className="text-sm">
                                {report.actualStudentsPresent}/{report.totalRegisteredStudents}
                              </span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <BookOpenIcon className="h-4 w-4 text-gray-500" />
                              <span className="text-sm">{report.venue}</span>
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
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* My Courses Tab */}
          <TabsContent value="courses">
            <Card>
              <CardHeader>
                <CardTitle>My Courses</CardTitle>
                <CardDescription>Courses assigned to you</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {courses.map((course) => (
                    <Card key={course.id}>
                      <CardContent className="pt-6">
                        <h3 className="font-semibold text-lg mb-2">{course.name}</h3>
                        <p className="text-sm text-gray-600 mb-2">Code: {course.code}</p>
                        <p className="text-sm text-gray-600 mb-2">Faculty: {course.faculty}</p>
                        <div className="flex items-center space-x-2">
                          <UsersIcon className="h-4 w-4 text-gray-500" />
                          <span className="text-sm">{course.totalStudents} registered students</span>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Monitoring Tab */}
          <TabsContent value="monitoring">
            <Card>
              <CardHeader>
                <CardTitle>Class Monitoring</CardTitle>
                <CardDescription>Monitor your class performance and attendance</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-center">
                        <h3 className="text-2xl font-bold text-blue-600">{reports.length}</h3>
                        <p className="text-sm text-gray-600">Total Reports</p>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-center">
                        <h3 className="text-2xl font-bold text-green-600">
                          {reports.length > 0
                            ? Math.round(
                                reports.reduce(
                                  (sum, report) => sum + Number.parseInt(report.actualStudentsPresent || 0),
                                  0,
                                ) / reports.length,
                              )
                            : 0}
                        </h3>
                        <p className="text-sm text-gray-600">Avg. Attendance</p>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-center">
                        <h3 className="text-2xl font-bold text-purple-600">{courses.length}</h3>
                        <p className="text-sm text-gray-600">Active Courses</p>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
