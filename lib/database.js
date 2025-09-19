// Mock database using in-memory storage for demonstration
// In production, this would connect to a real SQL database

class Database {
  constructor() {
    this.users = [
      {
        id: 1,
        email: "lecturer@luct.edu.ls",
        password: "password123",
        name: "Dr. John Smith",
        role: "lecturer",
        faculty: "Information Communication Technology",
      },
      {
        id: 2,
        email: "prl@luct.edu.ls",
        password: "password123",
        name: "Prof. Mary Johnson",
        role: "principal_lecturer",
        faculty: "Information Communication Technology",
      },
      {
        id: 3,
        email: "pl@luct.edu.ls",
        password: "password123",
        name: "Dr. David Wilson",
        role: "program_leader",
        faculty: "Information Communication Technology",
      },
      {
        id: 4,
        email: "student@luct.edu.ls",
        password: "password123",
        name: "Alice Brown",
        role: "student",
        faculty: "Information Communication Technology",
      },
    ]

    this.courses = [
      {
        id: 1,
        name: "Web Design",
        code: "BIWD2110",
        faculty: "Information Communication Technology",
        totalStudents: 25,
        lecturerId: 1,
      },
      {
        id: 2,
        name: "Software Engineering",
        code: "BISE3120",
        faculty: "Information Communication Technology",
        totalStudents: 30,
        lecturerId: 1,
      },
    ]

    this.reports = []
    this.ratings = []
    this.feedback = []
  }

  // User methods
  findUserByEmail(email) {
    return this.users.find((user) => user.email === email)
  }

  findUserById(id) {
    return this.users.find((user) => user.id === id)
  }

  createUser(userData) {
    const newUser = {
      id: this.users.length + 1,
      ...userData,
    }
    this.users.push(newUser)
    return newUser
  }

  // Course methods
  getCoursesByLecturer(lecturerId) {
    return this.courses.filter((course) => course.lecturerId === lecturerId)
  }

  getAllCourses() {
    return this.courses
  }

  getCourseById(id) {
    return this.courses.find((course) => course.id === id)
  }

  createCourse(courseData) {
    const newCourse = {
      id: this.courses.length + 1,
      ...courseData,
      createdAt: new Date().toISOString(),
    }
    this.courses.push(newCourse)
    return newCourse
  }

  updateCourse(id, updates) {
    const courseIndex = this.courses.findIndex((course) => course.id === id)
    if (courseIndex !== -1) {
      this.courses[courseIndex] = {
        ...this.courses[courseIndex],
        ...updates,
        updatedAt: new Date().toISOString(),
      }
      return this.courses[courseIndex]
    }
    return null
  }

  deleteCourse(id) {
    const courseIndex = this.courses.findIndex((course) => course.id === id)
    if (courseIndex !== -1) {
      const deletedCourse = this.courses[courseIndex]
      this.courses.splice(courseIndex, 1)
      return deletedCourse
    }
    return null
  }

  assignLecturerToCourse(courseId, lecturerId) {
    return this.updateCourse(courseId, { lecturerId })
  }

  getLecturersByRole() {
    return this.users.filter((user) => user.role === "lecturer")
  }

  // Report methods
  createReport(reportData) {
    const newReport = {
      id: this.reports.length + 1,
      ...reportData,
      createdAt: new Date().toISOString(),
    }
    this.reports.push(newReport)
    return newReport
  }

  getReportsByLecturer(lecturerId) {
    return this.reports.filter((report) => report.lecturerId === lecturerId)
  }

  getAllReports() {
    return this.reports
  }

  getReportById(id) {
    return this.reports.find((report) => report.id === id)
  }

  updateReport(id, updates) {
    const reportIndex = this.reports.findIndex((report) => report.id === id)
    if (reportIndex !== -1) {
      this.reports[reportIndex] = {
        ...this.reports[reportIndex],
        ...updates,
        updatedAt: new Date().toISOString(),
      }
      return this.reports[reportIndex]
    }
    return null
  }

  // Rating methods
  createRating(ratingData) {
    const newRating = {
      id: this.ratings.length + 1,
      ...ratingData,
      createdAt: new Date().toISOString(),
    }
    this.ratings.push(newRating)
    return newRating
  }

  getRatingsByReport(reportId) {
    return this.ratings.filter((rating) => rating.reportId === reportId)
  }

  getAllRatings() {
    return this.ratings
  }

  getAverageRating(reportId) {
    const ratings = this.getRatingsByReport(reportId)
    if (ratings.length === 0) return 0
    const sum = ratings.reduce((total, rating) => total + rating.rating, 0)
    return Math.round((sum / ratings.length) * 10) / 10
  }

  // Feedback methods for PRL functionality
  createFeedback(feedbackData) {
    const newFeedback = {
      id: this.feedback.length + 1,
      ...feedbackData,
      createdAt: new Date().toISOString(),
    }
    this.feedback.push(newFeedback)
    return newFeedback
  }

  getFeedbackByReport(reportId) {
    return this.feedback.filter((feedback) => feedback.reportId === reportId)
  }

  getAllFeedback() {
    return this.feedback
  }
}

// Create singleton instance
const db = new Database()

export default db
