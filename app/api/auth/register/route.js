import { NextResponse } from "next/server"
import db from "../../../../lib/database.js"
import { generateToken } from "../../../../lib/auth.js"

export async function POST(request) {
  try {
    const { email, password, name, role, faculty } = await request.json()

    if (!email || !password || !name || !role) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 })
    }

    // Check if user already exists
    const existingUser = db.findUserByEmail(email)
    if (existingUser) {
      return NextResponse.json({ error: "User already exists" }, { status: 409 })
    }

    const newUser = db.createUser({
      email,
      password, // In production, hash the password
      name,
      role,
      faculty: faculty || "Information Communication Technology",
    })

    const { password: _, ...userWithoutPassword } = newUser
    const token = generateToken(newUser)

    return NextResponse.json({
      user: userWithoutPassword,
      token,
      message: "Registration successful",
    })
  } catch (error) {
    console.error("Registration error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
