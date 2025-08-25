import bycrypt from 'bcrypt'
import env from '../../env.ts'

export const hashPassword = async (password: string) => {
    return bycrypt.hash(password, env.BCRYPT_ROUNDS)
}

export const comparePasswords = async (password: string, hash: string) => {
    return bycrypt.compare(password, hash)
}
