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

    let reports
    if (user.role === "lecturer") {
      reports = db.getReportsByLecturer(user.id)
    } else {
      reports = db.getAllReports()
    }

    return NextResponse.json({ reports })
  } catch (error) {
    console.error("Get reports error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request) {
  try {
    const token = request.headers.get("authorization")?.replace("Bearer ", "")
    const user = getUserFromToken(token)

    if (!user || user.role !== "lecturer") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const reportData = await request.json()

    const newReport = db.createReport({
      ...reportData,
      lecturerId: user.id,
      lecturerName: user.name,
      faculty: user.faculty,
    })

    return NextResponse.json({
      report: newReport,
      message: "Report created successfully",
    })
  } catch (error) {
    console.error("Create report error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
