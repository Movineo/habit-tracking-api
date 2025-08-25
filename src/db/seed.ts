import {db} from './connection.ts'
import {users, habits, entries, tags, habitTags} from './schema.ts'

const seed = async () => {
    console.log('Seeding database...')
    try {
        console.log('Clearing existing data...')
        await db.delete(users)
        await db.delete(habits)
        await db.delete(entries)
        await db.delete(tags)
        await db.delete(habitTags)
        console.log('Existing data cleared.')

        console.log('creating demo users...')
        const [demoUser] = await db
            .insert(users)
            .values({
                email: 'user@example.com',
                password: 'password',
                firstname: 'John',
                lastname: 'Doe',
                username: 'johndoe'
            })
            .returning()

        console.log('creating tags...')
        const [healthTag] = await db
            .insert(tags)
            .values(
                { name: 'Health', color: '#FF5733' }
            )
            .returning()

        console.log('creating habits...')
        const [exerciseHabit] = await db
            .insert(habits)
            .values({
                user_id: demoUser.id,
                name: 'Exercise',
                description: 'Daily morning exercise',
                frequency: 'daily',
                targetCount: 1
            })
            .returning()

        await db.insert(habitTags).values({
            habit_id: exerciseHabit.id,
            tag_id: healthTag.id
        })

        console.log('Adding completion entries...')
        const today = new Date()
        today.setHours(12, 0, 0, 0)

        for (let i = 0; i < 7; i++) {
            const entryDate = new Date(today)
            entryDate.setDate(today.getDate() - i)

            await db.insert(entries).values({
                habit_id: exerciseHabit.id,
                completionDate: entryDate,
                note: i === 0 ? 'Felt great after the workout!' : undefined
            })
        }

        // Debug: count users after seeding
        const usersCount = await db.select().from(users)
        console.log(`User count after seeding: ${usersCount.length}`)

        console.log('Seeding completed successfully.')
        console.log('user credentials:')
        console.log(`Email: ${demoUser.email}`)
        console.log(`Username: ${demoUser.username}`)
        console.log(`Password: ${demoUser.password}`)

    } catch (error) {
        console.error('Error seeding database:', error)
        if (error instanceof Error) {
            console.error('Error stack:', error.stack)
        }
        process.exit(1)
    }
}


seed()
    .then(() => {
        console.log('Seeding finished.')
        process.exit(0)
    })
    .catch((error) => {
        console.error('Seeding failed:', error)
        process.exit(1)
    })

export default seed