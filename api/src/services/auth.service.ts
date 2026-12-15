
import { verify } from "argon2"
import { SignJWT } from "jose"
import type { User } from "../domain/user.js"
import type { UserService } from "./user.service.js"

export class AuthService {
    private readonly jwtSecret: Uint8Array

    constructor(private readonly userService: UserService) {
        const secret = process.env.JWT_SECRET

        if (!secret) {
            throw new Error("JWT_SECRET is not defined")
        }

        this.jwtSecret = new TextEncoder().encode(secret)
    }

    async login(
        email: string,
        password: string
    ): Promise<{
        token: string
        user: Omit<User, "passwordHash">
    }> {
        const user = await this.userService.findByEmail(email)

        if (!user) {
            throw new Error("Invalid credentials")
        }

        const isPasswordValid = await verify(user.passwordHash, password)

        if (!isPasswordValid) {
            throw new Error("Invalid credentials")
        }

        const token = await new SignJWT({
            email: user.email,
            role: user.role
        })
            .setProtectedHeader({ alg: "HS256" })
            .setSubject(user.id)
            .setIssuedAt()
            .setExpirationTime("2h")
            .sign(this.jwtSecret)

        const { passwordHash, ...publicUser } = user

        return {
            token,
            user: publicUser
        }
    }
}
