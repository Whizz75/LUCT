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
import { CalendarIcon, ClockIcon, UsersIcon, BookOpenIcon, StarIcon } from "lucide-react"

export default function StudentDashboard() {
  const [user, setUser] = useState(null)
  const [reports, setReports] = useState([])
  const [courses, setCourses] = useState([])
  const [ratings, setRatings] = useState([])
  const [selectedReport, setSelectedReport] = useState(null)
  const [ratingForm, setRatingForm] = useState({
    rating: "",
    comment: "",
    category: "",
  })
  const [loading, setLoading] = useState(false)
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
    if (parsedUser.role !== "student") {
      window.location.href = "/"
      return
    }

    setUser(parsedUser)
    fetchReports(token)
    fetchCourses(token)
    fetchRatings(token)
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

  const fetchRatings = async (token) => {
    try {
      const response = await fetch("/api/ratings", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      const data = await response.json()
      if (response.ok) {
        setRatings(data.ratings)
      }
    } catch (error) {
      console.error("Error fetching ratings:", error)
    }
  }

  const handleRatingSubmit = async (e) => {
    e.preventDefault()
    if (!selectedReport || !ratingForm.rating) return

    setLoading(true)
    try {
      const token = localStorage.getItem("token")
      const response = await fetch("/api/ratings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          reportId: selectedReport.id,
          rating: Number.parseInt(ratingForm.rating),
          comment: ratingForm.comment,
          category: ratingForm.category,
        }),
      })

      const data = await response.json()

      if (response.ok) {
        toast({
          title: "Success",
          description: "Rating submitted successfully!",
        })
        setRatingForm({
          rating: "",
          comment: "",
          category: "",
        })
        setSelectedReport(null)
        fetchRatings(token)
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
        return <Badge className="bg-green-100 text-green-800">Approved</Badge>
      case "rejected":
        return <Badge className="bg-red-100 text-red-800">Rejected</Badge>
      case "reviewed":
        return <Badge className="bg-blue-100 text-blue-800">Reviewed</Badge>
      default:
        return <Badge variant="secondary">Pending</Badge>
    }
  }

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, i) => (
      <StarIcon key={i} className={`h-4 w-4 ${i < rating ? "text-yellow-400 fill-current" : "text-gray-300"}`} />
    ))
  }

  const getAverageRating = (reportId) => {
    const reportRatings = ratings.filter((r) => r.reportId === reportId)
    if (reportRatings.length === 0) return 0
    const sum = reportRatings.reduce((total, rating) => total + rating.rating, 0)
    return Math.round((sum / reportRatings.length) * 10) / 10
  }

  const hasUserRated = (reportId) => {
    return ratings.some((rating) => rating.reportId === reportId && rating.studentId === user?.id)
  }

  const filteredReports = reports.filter(
    (report) =>
      report.courseName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.lecturerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.topicTaught?.toLowerCase().includes(searchTerm.toLowerCase()),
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
              <p className="text-sm text-gray-600">Student Dashboard</p>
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
        <Tabs defaultValue="monitoring" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="monitoring">Monitoring</TabsTrigger>
            <TabsTrigger value="rating">Rating</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          {/* Monitoring Tab */}
          <TabsContent value="monitoring">
            <Card>
              <CardHeader>
                <CardTitle>Class Monitoring</CardTitle>
                <CardDescription>Monitor your classes and lecturer performance</CardDescription>

                {/* Search */}
                <div className="max-w-md mt-4">
                  <Input
                    placeholder="Search by course, lecturer, or topic..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </CardHeader>
              <CardContent>
                {/* Statistics Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-center">
                        <h3 className="text-2xl font-bold text-blue-600">{courses.length}</h3>
                        <p className="text-sm text-gray-600">Total Courses</p>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-center">
                        <h3 className="text-2xl font-bold text-green-600">{reports.length}</h3>
                        <p className="text-sm text-gray-600">Class Reports</p>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-center">
                        <h3 className="text-2xl font-bold text-purple-600">
                          {reports.filter((r) => r.status === "approved").length}
                        </h3>
                        <p className="text-sm text-gray-600">Approved Classes</p>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-center">
                        <h3 className="text-2xl font-bold text-orange-600">
                          {ratings.filter((r) => r.studentId === user.id).length}
                        </h3>
                        <p className="text-sm text-gray-600">My Ratings</p>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Reports List */}
                {filteredReports.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No class reports available.</p>
                ) : (
                  <div className="space-y-4">
                    {filteredReports.map((report) => {
                      const avgRating = getAverageRating(report.id)
                      const reportRatings = ratings.filter((r) => r.reportId === report.id)

                      return (
                        <Card key={report.id} className="border-l-4 border-l-blue-500">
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
                            </div>

                            <div className="flex justify-between items-center">
                              <div className="flex items-center space-x-4">
                                <div className="flex items-center space-x-1">
                                  {renderStars(Math.round(avgRating))}
                                  <span className="text-sm text-gray-600 ml-2">
                                    {avgRating > 0 ? `${avgRating}/5` : "No ratings"}
                                  </span>
                                </div>
                                <span className="text-sm text-gray-500">({reportRatings.length} ratings)</span>
                              </div>

                              <span className="text-sm text-gray-500">
                                {new Date(report.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                          </CardContent>
                        </Card>
                      )
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Rating Tab */}
          <TabsContent value="rating">
            <Card>
              <CardHeader>
                <CardTitle>Rate Classes</CardTitle>
                <CardDescription>Rate your classes and provide feedback to improve teaching quality</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {reports.map((report) => {
                    const hasRated = hasUserRated(report.id)
                    const avgRating = getAverageRating(report.id)

                    return (
                      <Card key={report.id} className="border-l-4 border-l-yellow-500">
                        <CardContent className="pt-6">
                          <div className="flex justify-between items-start mb-4">
                            <div>
                              <h3 className="font-semibold text-lg">{report.courseName}</h3>
                              <p className="text-sm text-gray-600">
                                {report.courseCode} - {report.lecturerName}
                              </p>
                              <p className="text-sm text-gray-500">{report.dateOfLecture}</p>
                            </div>
                            <div className="flex items-center space-x-2">
                              <div className="flex items-center space-x-1">
                                {renderStars(Math.round(avgRating))}
                                <span className="text-sm text-gray-600 ml-2">
                                  {avgRating > 0 ? `${avgRating}/5` : "No ratings"}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="mb-4">
                            <p className="text-sm">
                              <strong>Topic:</strong> {report.topicTaught}
                            </p>
                          </div>

                          <div className="flex justify-between items-center">
                            <div>
                              {hasRated ? (
                                <Badge className="bg-green-100 text-green-800">Already Rated</Badge>
                              ) : (
                                <Badge variant="outline">Not Rated</Badge>
                              )}
                            </div>

                            {!hasRated && (
                              <Dialog>
                                <DialogTrigger asChild>
                                  <Button variant="outline" size="sm" onClick={() => setSelectedReport(report)}>
                                    <StarIcon className="h-4 w-4 mr-2" />
                                    Rate Class
                                  </Button>
                                </DialogTrigger>
                                <DialogContent>
                                  <DialogHeader>
                                    <DialogTitle>Rate This Class</DialogTitle>
                                    <DialogDescription>
                                      Rate the class and provide feedback to help improve teaching quality
                                    </DialogDescription>
                                  </DialogHeader>

                                  {selectedReport && (
                                    <form onSubmit={handleRatingSubmit} className="space-y-4">
                                      <div className="bg-gray-50 p-4 rounded-lg">
                                        <h4 className="font-semibold">{selectedReport.courseName}</h4>
                                        <p className="text-sm text-gray-600">
                                          {selectedReport.lecturerName} - {selectedReport.dateOfLecture}
                                        </p>
                                        <p className="text-sm text-gray-600">Topic: {selectedReport.topicTaught}</p>
                                      </div>

                                      <div className="space-y-2">
                                        <Label htmlFor="rating">Rating (1-5 stars)</Label>
                                        <Select
                                          value={ratingForm.rating}
                                          onValueChange={(value) => setRatingForm({ ...ratingForm, rating: value })}
                                        >
                                          <SelectTrigger>
                                            <SelectValue placeholder="Select rating" />
                                          </SelectTrigger>
                                          <SelectContent>
                                            <SelectItem value="5">5 - Excellent</SelectItem>
                                            <SelectItem value="4">4 - Good</SelectItem>
                                            <SelectItem value="3">3 - Average</SelectItem>
                                            <SelectItem value="2">2 - Poor</SelectItem>
                                            <SelectItem value="1">1 - Very Poor</SelectItem>
                                          </SelectContent>
                                        </Select>
                                      </div>

                                      <div className="space-y-2">
                                        <Label htmlFor="category">Category</Label>
                                        <Select
                                          value={ratingForm.category}
                                          onValueChange={(value) => setRatingForm({ ...ratingForm, category: value })}
                                        >
                                          <SelectTrigger>
                                            <SelectValue placeholder="Select category" />
                                          </SelectTrigger>
                                          <SelectContent>
                                            <SelectItem value="teaching_quality">Teaching Quality</SelectItem>
                                            <SelectItem value="content_clarity">Content Clarity</SelectItem>
                                            <SelectItem value="engagement">Student Engagement</SelectItem>
                                            <SelectItem value="preparation">Class Preparation</SelectItem>
                                            <SelectItem value="overall">Overall Experience</SelectItem>
                                          </SelectContent>
                                        </Select>
                                      </div>

                                      <div className="space-y-2">
                                        <Label htmlFor="comment">Comment (Optional)</Label>
                                        <Textarea
                                          id="comment"
                                          value={ratingForm.comment}
                                          onChange={(e) => setRatingForm({ ...ratingForm, comment: e.target.value })}
                                          placeholder="Share your feedback about this class..."
                                          rows={3}
                                        />
                                      </div>

                                      <Button type="submit" className="w-full" disabled={loading || !ratingForm.rating}>
                                        {loading ? "Submitting..." : "Submit Rating"}
                                      </Button>
                                    </form>
                                  )}
                                </DialogContent>
                              </Dialog>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics">
            <Card>
              <CardHeader>
                <CardTitle>Rating Analytics</CardTitle>
                <CardDescription>View rating trends and analytics for your courses</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Course Performance */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Course Performance</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {courses.map((course) => {
                          const courseReports = reports.filter((r) => r.courseName === course.name)
                          const courseRatings = courseReports.flatMap((report) =>
                            ratings.filter((r) => r.reportId === report.id),
                          )
                          const avgRating =
                            courseRatings.length > 0
                              ? courseRatings.reduce((sum, r) => sum + r.rating, 0) / courseRatings.length
                              : 0

                          return (
                            <div key={course.id} className="flex justify-between items-center">
                              <div>
                                <p className="font-medium">{course.name}</p>
                                <p className="text-sm text-gray-600">{course.code}</p>
                              </div>
                              <div className="flex items-center space-x-2">
                                {renderStars(Math.round(avgRating))}
                                <span className="text-sm text-gray-600">
                                  {avgRating > 0 ? avgRating.toFixed(1) : "N/A"}
                                </span>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </CardContent>
                  </Card>

                  {/* My Rating Summary */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">My Rating Summary</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <span>Total Ratings Given:</span>
                          <Badge variant="secondary">{ratings.filter((r) => r.studentId === user.id).length}</Badge>
                        </div>

                        <div className="flex justify-between items-center">
                          <span>Average Rating Given:</span>
                          <span className="font-medium">
                            {ratings.filter((r) => r.studentId === user.id).length > 0
                              ? (
                                  ratings.filter((r) => r.studentId === user.id).reduce((sum, r) => sum + r.rating, 0) /
                                  ratings.filter((r) => r.studentId === user.id).length
                                ).toFixed(1)
                              : "N/A"}
                          </span>
                        </div>

                        <div className="space-y-2">
                          <p className="text-sm font-medium">Rating Distribution:</p>
                          {[5, 4, 3, 2, 1].map((star) => {
                            const count = ratings.filter((r) => r.studentId === user.id && r.rating === star).length
                            const total = ratings.filter((r) => r.studentId === user.id).length
                            const percentage = total > 0 ? (count / total) * 100 : 0

                            return (
                              <div key={star} className="flex items-center space-x-2">
                                <span className="text-sm w-8">{star}★</span>
                                <div className="flex-1 bg-gray-200 rounded-full h-2">
                                  <div className="bg-yellow-400 h-2 rounded-full" style={{ width: `${percentage}%` }} />
                                </div>
                                <span className="text-sm w-12">{count}</span>
                              </div>
                            )
                          })}
                        </div>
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
