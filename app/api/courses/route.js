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

    let courses
    if (user.role === "lecturer") {
      courses = db.getCoursesByLecturer(user.id)
    } else {
      courses = db.getAllCourses()
    }

    return NextResponse.json({ courses })
  } catch (error) {
    console.error("Get courses error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request) {
  try {
    const token = request.headers.get("authorization")?.replace("Bearer ", "")
    const user = getUserFromToken(token)

    if (!user || user.role !== "program_leader") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const courseData = await request.json()

    const newCourse = db.createCourse({
      ...courseData,
      faculty: user.faculty,
    })

    return NextResponse.json({
      course: newCourse,
      message: "Course created successfully",
    })
  } catch (error) {
    console.error("Create course error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
