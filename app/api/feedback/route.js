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

    let feedback
    if (reportId) {
      feedback = db.getFeedbackByReport(Number.parseInt(reportId))
    } else {
      feedback = db.getAllFeedback()
    }

    return NextResponse.json({ feedback })
  } catch (error) {
    console.error("Get feedback error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request) {
  try {
    const token = request.headers.get("authorization")?.replace("Bearer ", "")
    const user = getUserFromToken(token)

    if (!user || (user.role !== "principal_lecturer" && user.role !== "program_leader")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const feedbackData = await request.json()

    const newFeedback = db.createFeedback({
      ...feedbackData,
      reviewerId: user.id,
      reviewerName: user.name,
      reviewerRole: user.role,
    })

    // Update report status if provided
    if (feedbackData.reportId && feedbackData.status) {
      db.updateReport(feedbackData.reportId, {
        status: feedbackData.status,
        reviewedBy: user.id,
        reviewedAt: new Date().toISOString(),
      })
    }

    return NextResponse.json({
      feedback: newFeedback,
      message: "Feedback added successfully",
    })
  } catch (error) {
    console.error("Create feedback error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
