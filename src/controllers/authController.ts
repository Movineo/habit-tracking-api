import type { Request, Response } from 'express'
import { db} from '../db/connection.ts'
import {type NewUser, users, type User } from '../db/schema.ts'
import { generateToken } from '../utils/jwt.ts'
import { comparePasswords, hashPassword } from '../utils/password.ts'
import { eq } from 'drizzle-orm'


export const register = async (
    req: Request<any, any, NewUser>,
    res: Response
    ) => {
    try {
        const hashedPassword = await hashPassword(req.body.password)
        const [user] = await db.insert(users).values({
            ...req.body,
            password: hashedPassword
        })
        .returning({
            id: users.id,
            email: users.email,
            username: users.username,
            firstName: users.firstname,
            lastName: users.lastname,
            createdAt: users.created_at

        })
        const token = await generateToken({
            id: user.id,
            email: user.email,
            username: user.username
        })
        res.status(201).json({ 
            message: 'User registered successfully',
            user,
            token 
        })       
    } catch (error) {
        console.error('Registration error:', error)
        res.status(500).json({ message: 'Failed to register user' })
    }   
}

export const login = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body
        const user = await db.query.users.findFirst({
            where: eq(users.email, email)
        })
        if (!user) {
            return res.status(401).json({ message: 'Invalid credentials' })
        }
        const isValid = await comparePasswords(password, user.password)
        if (!isValid) {
            return res.status(401).json({ message: 'Invalid credentials' })
        }
        const token = await generateToken({
            id: user.id,
            email: user.email,
            username: user.username
        })
        res.status(200).json({
            message: 'User logged in successfully',
            user: {
                id: user.id,
                email: user.email,
                username: user.username,
                firstName: user.firstname,
                lastName: user.lastname,
                createdAt: user.created_at
            },
            token
        })
    } catch (error) {
        console.error('Login error:', error)
        res.status(500).json({ message: 'Failed to log in user' })
    }
}
