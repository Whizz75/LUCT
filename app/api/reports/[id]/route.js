import { NextResponse } from "next/server"
import db from "../../../../lib/database.js"
import { getUserFromToken } from "../../../../lib/auth.js"

export async function GET(request, { params }) {
  try {
    const token = request.headers.get("authorization")?.replace("Bearer ", "")
    const user = getUserFromToken(token)

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const reportId = Number.parseInt(params.id)
    const report = db.getReportById(reportId)

    if (!report) {
      return NextResponse.json({ error: "Report not found" }, { status: 404 })
    }

    // Check authorization
    if (user.role === "lecturer" && report.lecturerId !== user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get feedback for this report
    const feedback = db.getFeedbackByReport(reportId)

    return NextResponse.json({
      report: {
        ...report,
        feedback,
      },
    })
  } catch (error) {
    console.error("Get report error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function PUT(request, { params }) {
  try {
    const token = request.headers.get("authorization")?.replace("Bearer ", "")
    const user = getUserFromToken(token)

    if (!user || (user.role !== "principal_lecturer" && user.role !== "program_leader")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const reportId = Number.parseInt(params.id)
    const updates = await request.json()

    const updatedReport = db.updateReport(reportId, updates)

    if (!updatedReport) {
      return NextResponse.json({ error: "Report not found" }, { status: 404 })
    }

    return NextResponse.json({
      report: updatedReport,
      message: "Report updated successfully",
    })
  } catch (error) {
    console.error("Update report error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
