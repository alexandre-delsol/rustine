import { User } from "../../../domain/user.js"
import type { Models } from "../../../../prisma/contract.d.js"

type UserRecord = Omit<
    Models.public_User,
    "clientAppointments" | "mechanicAppointments"
>

export class UserMapper {
    static toDomain(record: UserRecord): User {
        return new User(
            record.id,
            record.email,
            record.passwordHash,
            record.role
        )
    }

    static toPersistence(user: User): UserRecord {
        return {
            id: user.id,
            email: user.email,
            passwordHash: user.passwordHash,
            role: user.role
        }
    }
}
