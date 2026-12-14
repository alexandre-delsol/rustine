
export type UserRole = "CLIENT" | "MECHANIC" | "MANAGER"

export class User {
    constructor(
        public id: string,
        public email: string,
        public passwordHash: string,
        public role: UserRole
    ) { }
}
