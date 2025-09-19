import { NextResponse } from "next/server"
import db from "../../../lib/database.js"
import { getUserFromToken } from "../../../lib/auth.js"

export async function GET(request) {
  try {
    const token = request.headers.get("authorization")?.replace("Bearer ", "")
    const user = getUserFromToken(token)

    if (!user || user.role !== "program_leader") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const lecturers = db.getLecturersByRole()

    return NextResponse.json({ lecturers })
  } catch (error) {
    console.error("Get lecturers error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
