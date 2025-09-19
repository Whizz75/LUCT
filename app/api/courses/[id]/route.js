import { NextResponse } from "next/server"
import db from "../../../../lib/database.js"
import { getUserFromToken } from "../../../../lib/auth.js"

export async function PUT(request, { params }) {
  try {
    const token = request.headers.get("authorization")?.replace("Bearer ", "")
    const user = getUserFromToken(token)

    if (!user || user.role !== "program_leader") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const courseId = Number.parseInt(params.id)
    const updates = await request.json()

    const updatedCourse = db.updateCourse(courseId, updates)

    if (!updatedCourse) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 })
    }

    return NextResponse.json({
      course: updatedCourse,
      message: "Course updated successfully",
    })
  } catch (error) {
    console.error("Update course error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(request, { params }) {
  try {
    const token = request.headers.get("authorization")?.replace("Bearer ", "")
    const user = getUserFromToken(token)

    if (!user || user.role !== "program_leader") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const courseId = Number.parseInt(params.id)
    const deletedCourse = db.deleteCourse(courseId)

    if (!deletedCourse) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 })
    }

    return NextResponse.json({
      message: "Course deleted successfully",
    })
  } catch (error) {
    console.error("Delete course error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
