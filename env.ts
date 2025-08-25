import {env as loadEnv} from 'custom-env'
import {z} from 'zod'

process.env.APP_STAGE = process.env.APP_STAGE || 'dev'

const isProduction = process.env.APP_STAGE === 'prod'
const isDevelopment = process.env.APP_STAGE === 'dev'
const isTesting = process.env.APP_STAGE === 'test'

if(isDevelopment){
    loadEnv()  
} else if(isTesting){
    loadEnv('test')  
}

const envSchema = z.object({
    NODE_ENV: z
    .enum(['dev', 'test', 'prod'])
    .default('dev'),

    APP_STAGE: z
    .enum(['dev', 'test', 'prod'])
    .default('dev'),

    PORT: z
    .coerce.number().positive().default(3000),

    DATABASE_URL: z
    .string().startsWith('postgresql://'),

    JWT_SECRET: z
    .string().min(32, 'Must be 32 characters long '),

    JWT_EXPIRE_IN: z
    .string().default('1d'),

    BCRYPT_ROUNDS: z
    .coerce.number().min(4).max(12).default(10)
})

export type Env = z.infer<typeof envSchema>
let env: Env

try{
    env = envSchema.parse(process.env)
} catch (error) {
    if (error instanceof z.ZodError) {
        console.error('Invalid environment variables')
        console.error(JSON.stringify(error.flatten().fieldErrors, null, 2))

        error.issues.forEach(err => {
            const path = err.path.join('.')
            console.log(` - ${path}: ${err.message}`)
        })
        process.exit(1)
    }
    throw error
}

export const isProd = () => env.APP_STAGE === 'prod'
export const isDev = () => env.APP_STAGE === 'dev'
export const isTest = () => env.APP_STAGE === 'test'

export { env }
export default env
