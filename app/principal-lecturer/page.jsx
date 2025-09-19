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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../components/ui/dialog"
import {
  CalendarIcon,
  ClockIcon,
  UsersIcon,
  BookOpenIcon,
  MessageSquareIcon,
  CheckCircleIcon,
  XCircleIcon,
  AlertCircleIcon,
} from "lucide-react"

export default function PrincipalLecturerDashboard() {
  const [user, setUser] = useState(null)
  const [reports, setReports] = useState([])
  const [courses, setCourses] = useState([])
  const [selectedReport, setSelectedReport] = useState(null)
  const [feedbackText, setFeedbackText] = useState("")
  const [reportStatus, setReportStatus] = useState("")
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const { toast } = useToast()

  useEffect(() => {
    const userData = localStorage.getItem("user")
    const token = localStorage.getItem("token")

    if (!userData || !token) {
      window.location.href = "/"
      return
    }

    const parsedUser = JSON.parse(userData)
    if (parsedUser.role !== "principal_lecturer") {
      window.location.href = "/"
      return
    }

    setUser(parsedUser)
    fetchReports(token)
    fetchCourses(token)
  }, [])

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

  const fetchReportDetails = async (reportId) => {
    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`/api/reports/${reportId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      const data = await response.json()
      if (response.ok) {
        setSelectedReport(data.report)
      }
    } catch (error) {
      console.error("Error fetching report details:", error)
    }
  }

  const handleAddFeedback = async () => {
    if (!feedbackText.trim() || !selectedReport) return

    setLoading(true)
    try {
      const token = localStorage.getItem("token")
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          reportId: selectedReport.id,
          feedback: feedbackText,
          status: reportStatus || "reviewed",
        }),
      })

      const data = await response.json()

      if (response.ok) {
        toast({
          title: "Success",
          description: "Feedback added successfully!",
        })
        setFeedbackText("")
        setReportStatus("")
        fetchReportDetails(selectedReport.id)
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

  const getStatusBadge = (status) => {
    switch (status) {
      case "approved":
        return (
          <Badge className="bg-green-100 text-green-800">
            <CheckCircleIcon className="h-3 w-3 mr-1" />
            Approved
          </Badge>
        )
      case "rejected":
        return (
          <Badge className="bg-red-100 text-red-800">
            <XCircleIcon className="h-3 w-3 mr-1" />
            Rejected
          </Badge>
        )
      case "reviewed":
        return (
          <Badge className="bg-blue-100 text-blue-800">
            <AlertCircleIcon className="h-3 w-3 mr-1" />
            Reviewed
          </Badge>
        )
      default:
        return <Badge variant="secondary">Pending</Badge>
    }
  }

  const filteredReports = reports.filter((report) => {
    const matchesSearch =
      report.courseName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.lecturerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.topicTaught?.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus =
      statusFilter === "all" || report.status === statusFilter || (!report.status && statusFilter === "pending")

    return matchesSearch && matchesStatus
  })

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
              <p className="text-sm text-gray-600">Principal Lecturer Dashboard</p>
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
        <Tabs defaultValue="reports" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="reports">Reports</TabsTrigger>
            <TabsTrigger value="courses">Courses</TabsTrigger>
            <TabsTrigger value="monitoring">Monitoring</TabsTrigger>
            <TabsTrigger value="classes">Classes</TabsTrigger>
            <TabsTrigger value="rating">Rating</TabsTrigger>
          </TabsList>

          {/* Reports Tab */}
          <TabsContent value="reports">
            <Card>
              <CardHeader>
                <CardTitle>Lecture Reports Review</CardTitle>
                <CardDescription>Review and provide feedback on lecturer reports</CardDescription>

                {/* Search and Filter */}
                <div className="flex flex-col sm:flex-row gap-4 mt-4">
                  <div className="flex-1">
                    <Input
                      placeholder="Search by course, lecturer, or topic..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-full sm:w-48">
                      <SelectValue placeholder="Filter by status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Reports</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="reviewed">Reviewed</SelectItem>
                      <SelectItem value="approved">Approved</SelectItem>
                      <SelectItem value="rejected">Rejected</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
              <CardContent>
                {filteredReports.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No reports found.</p>
                ) : (
                  <div className="space-y-4">
                    {filteredReports.map((report) => (
                      <Card key={report.id} className="border-l-4 border-l-purple-500">
                        <CardContent className="pt-6">
                          <div className="flex justify-between items-start mb-4">
                            <div>
                              <h3 className="font-semibold text-lg">{report.courseName}</h3>
                              <p className="text-sm text-gray-600">
                                {report.courseCode} - {report.lecturerName}
                              </p>
                            </div>
                            <div className="flex items-center space-x-2">
                              {getStatusBadge(report.status)}
                              <Badge variant="outline">{report.weekOfReporting}</Badge>
                            </div>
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

                          <div className="space-y-2 mb-4">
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

                          <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-500">
                              Submitted: {new Date(report.createdAt).toLocaleDateString()}
                            </span>
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button variant="outline" size="sm" onClick={() => fetchReportDetails(report.id)}>
                                  <MessageSquareIcon className="h-4 w-4 mr-2" />
                                  Review & Feedback
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                                <DialogHeader>
                                  <DialogTitle>Report Review</DialogTitle>
                                  <DialogDescription>Add feedback and update status for this report</DialogDescription>
                                </DialogHeader>

                                {selectedReport && (
                                  <div className="space-y-6">
                                    {/* Report Details */}
                                    <div className="bg-gray-50 p-4 rounded-lg">
                                      <h4 className="font-semibold mb-2">{selectedReport.courseName}</h4>
                                      <div className="grid grid-cols-2 gap-2 text-sm">
                                        <p>
                                          <strong>Lecturer:</strong> {selectedReport.lecturerName}
                                        </p>
                                        <p>
                                          <strong>Date:</strong> {selectedReport.dateOfLecture}
                                        </p>
                                        <p>
                                          <strong>Attendance:</strong> {selectedReport.actualStudentsPresent}/
                                          {selectedReport.totalRegisteredStudents}
                                        </p>
                                        <p>
                                          <strong>Venue:</strong> {selectedReport.venue}
                                        </p>
                                      </div>
                                    </div>

                                    {/* Existing Feedback */}
                                    {selectedReport.feedback && selectedReport.feedback.length > 0 && (
                                      <div>
                                        <h4 className="font-semibold mb-2">Previous Feedback</h4>
                                        <div className="space-y-2">
                                          {selectedReport.feedback.map((fb) => (
                                            <div key={fb.id} className="bg-blue-50 p-3 rounded">
                                              <p className="text-sm">{fb.feedback}</p>
                                              <p className="text-xs text-gray-600 mt-1">
                                                By {fb.reviewerName} on {new Date(fb.createdAt).toLocaleDateString()}
                                              </p>
                                            </div>
                                          ))}
                                        </div>
                                      </div>
                                    )}

                                    {/* Add New Feedback */}
                                    <div className="space-y-4">
                                      <div>
                                        <Label htmlFor="feedback">Add Feedback</Label>
                                        <Textarea
                                          id="feedback"
                                          value={feedbackText}
                                          onChange={(e) => setFeedbackText(e.target.value)}
                                          placeholder="Enter your feedback and recommendations..."
                                          rows={4}
                                        />
                                      </div>

                                      <div>
                                        <Label htmlFor="status">Update Status</Label>
                                        <Select value={reportStatus} onValueChange={setReportStatus}>
                                          <SelectTrigger>
                                            <SelectValue placeholder="Select status" />
                                          </SelectTrigger>
                                          <SelectContent>
                                            <SelectItem value="reviewed">Reviewed</SelectItem>
                                            <SelectItem value="approved">Approved</SelectItem>
                                            <SelectItem value="rejected">Rejected</SelectItem>
                                          </SelectContent>
                                        </Select>
                                      </div>

                                      <Button
                                        onClick={handleAddFeedback}
                                        disabled={loading || !feedbackText.trim()}
                                        className="w-full"
                                      >
                                        {loading ? "Adding Feedback..." : "Add Feedback"}
                                      </Button>
                                    </div>
                                  </div>
                                )}
                              </DialogContent>
                            </Dialog>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Courses Tab */}
          <TabsContent value="courses">
            <Card>
              <CardHeader>
                <CardTitle>All Courses & Lectures</CardTitle>
                <CardDescription>View all courses and lectures under your supervision</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {courses.map((course) => (
                    <Card key={course.id}>
                      <CardContent className="pt-6">
                        <h3 className="font-semibold text-lg mb-2">{course.name}</h3>
                        <p className="text-sm text-gray-600 mb-2">Code: {course.code}</p>
                        <p className="text-sm text-gray-600 mb-2">Faculty: {course.faculty}</p>
                        <div className="flex items-center space-x-2 mb-2">
                          <UsersIcon className="h-4 w-4 text-gray-500" />
                          <span className="text-sm">{course.totalStudents} registered students</span>
                        </div>
                        <p className="text-sm text-gray-600">
                          Lecturer: {courses.find((c) => c.id === course.id)?.lecturerName || "Dr. John Smith"}
                        </p>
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
                <CardTitle>Faculty Monitoring</CardTitle>
                <CardDescription>Monitor overall faculty performance and statistics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-center">
                        <h3 className="text-3xl font-bold text-purple-600">{reports.length}</h3>
                        <p className="text-sm text-gray-600">Total Reports</p>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-center">
                        <h3 className="text-3xl font-bold text-green-600">
                          {reports.filter((r) => r.status === "approved").length}
                        </h3>
                        <p className="text-sm text-gray-600">Approved Reports</p>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-center">
                        <h3 className="text-3xl font-bold text-yellow-600">
                          {reports.filter((r) => !r.status || r.status === "pending").length}
                        </h3>
                        <p className="text-sm text-gray-600">Pending Review</p>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-center">
                        <h3 className="text-3xl font-bold text-blue-600">
                          {reports.length > 0
                            ? Math.round(
                                reports.reduce(
                                  (sum, report) => sum + Number.parseInt(report.actualStudentsPresent || 0),
                                  0,
                                ) / reports.length,
                              )
                            : 0}
                          %
                        </h3>
                        <p className="text-sm text-gray-600">Avg. Attendance</p>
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
                <CardDescription>Overview of all classes and their recent activities</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {courses.map((course) => {
                    const courseReports = reports.filter((r) => r.courseName === course.name)
                    const latestReport = courseReports[courseReports.length - 1]

                    return (
                      <Card key={course.id} className="border-l-4 border-l-indigo-500">
                        <CardContent className="pt-6">
                          <div className="flex justify-between items-start mb-4">
                            <div>
                              <h3 className="font-semibold text-lg">{course.name}</h3>
                              <p className="text-sm text-gray-600">{course.code}</p>
                            </div>
                            <Badge variant="outline">{courseReports.length} reports</Badge>
                          </div>

                          {latestReport ? (
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                              <div>
                                <p className="text-sm font-medium">Last Class</p>
                                <p className="text-sm text-gray-600">{latestReport.dateOfLecture}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium">Attendance</p>
                                <p className="text-sm text-gray-600">
                                  {latestReport.actualStudentsPresent}/{latestReport.totalRegisteredStudents}
                                </p>
                              </div>
                              <div>
                                <p className="text-sm font-medium">Topic</p>
                                <p className="text-sm text-gray-600">{latestReport.topicTaught?.substring(0, 30)}...</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium">Status</p>
                                {getStatusBadge(latestReport.status)}
                              </div>
                            </div>
                          ) : (
                            <p className="text-sm text-gray-500">No reports submitted yet</p>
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
                <CardDescription>Rate and evaluate lecturer performance</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <p className="text-gray-500">Rating system coming soon...</p>
                  <p className="text-sm text-gray-400 mt-2">
                    This feature will allow you to rate lecturer performance based on their reports and class
                    management.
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
