// Authentication utilities
import db from "./database.js"

export function validateUser(email, password) {
  const user = db.findUserByEmail(email)
  if (user && user.password === password) {
    // In production, use proper password hashing
    const { password: _, ...userWithoutPassword } = user
    return userWithoutPassword
  }
  return null
}

export function getUserFromToken(token) {
  try {
    // In production, use proper JWT verification
    const userId = Number.parseInt(token)
    const user = db.findUserById(userId)
    if (user) {
      const { password: _, ...userWithoutPassword } = user
      return userWithoutPassword
    }
  } catch (error) {
    console.error("Invalid token:", error)
  }
  return null
}

export function generateToken(user) {
  // In production, use proper JWT generation
  return user.id.toString()
}
