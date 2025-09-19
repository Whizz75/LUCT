import { NextResponse } from "next/server"
import db from "../../../lib/database.js"
import { getUserFromToken } from "../../../lib/auth.js"

export async function GET(request) {
  try {
    const token = request.headers.get("authorization")?.replace("Bearer ", "")
    const user = getUserFromToken(token)

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const url = new URL(request.url)
    const reportId = url.searchParams.get("reportId")
    const lecturerId = url.searchParams.get("lecturerId")

    let ratings
    if (reportId) {
      ratings = db.getRatingsByReport(Number.parseInt(reportId))
    } else if (lecturerId) {
      // Get ratings for all reports by a specific lecturer
      const lecturerReports = db.getReportsByLecturer(Number.parseInt(lecturerId))
      ratings = lecturerReports.flatMap((report) => db.getRatingsByReport(report.id))
    } else {
      ratings = db.getAllRatings()
    }

    return NextResponse.json({ ratings })
  } catch (error) {
    console.error("Get ratings error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request) {
  try {
    const token = request.headers.get("authorization")?.replace("Bearer ", "")
    const user = getUserFromToken(token)

    if (!user || user.role !== "student") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const ratingData = await request.json()

    // Check if student has already rated this report
    const existingRatings = db.getRatingsByReport(ratingData.reportId)
    const existingRating = existingRatings.find((rating) => rating.studentId === user.id)

    if (existingRating) {
      return NextResponse.json({ error: "You have already rated this report" }, { status: 409 })
    }

    const newRating = db.createRating({
      ...ratingData,
      studentId: user.id,
      studentName: user.name,
    })

    return NextResponse.json({
      rating: newRating,
      message: "Rating submitted successfully",
    })
  } catch (error) {
    console.error("Create rating error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
