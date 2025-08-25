import {
    pgTable,
    uuid,
    text,
    timestamp,
    varchar,
    boolean,
    integer
} from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'
import {createInsertSchema, createSelectSchema} from 'drizzle-zod'

export const users = pgTable('users', {
    id: uuid('id').primaryKey().defaultRandom(),
    email: varchar('email', { length: 255 }).notNull().unique(),
    username: varchar('username', { length: 50 }).notNull().unique(),
    password: varchar('password', { length: 100 }).notNull(),
    firstname: varchar('firstname', { length: 50 }),
    lastname: varchar('lastname', { length: 50 }),
    created_at: timestamp('created_at').defaultNow().notNull(),
    updated_at: timestamp('updated_at').defaultNow().notNull()
})

export const habits = pgTable('habits', {
    id: uuid('id').primaryKey().defaultRandom(),
    user_id: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
    name: varchar('name', { length: 100 }).notNull(),
    description: text('description'),
    frequency: varchar('frequency', { length: 50 }).notNull(),
    targetCount: integer('target_count').default(1),
    isActive: boolean('is_active').default(true).notNull(),
    created_at: timestamp('created_at').defaultNow().notNull(),
    updated_at: timestamp('updated_at').defaultNow().notNull()
})

export const entries = pgTable('entries', {
    id: uuid('id').primaryKey().defaultRandom(),
    habit_id: uuid('habit_id').references(() => habits.id, { onDelete: 'cascade' }).notNull(),
    completionDate: timestamp('completion_date').defaultNow().notNull(),
    note: text('note'),
    created_at: timestamp('created_at').defaultNow().notNull(),
})

export const tags = pgTable('tags', {
    id: uuid('id').primaryKey().defaultRandom(),
    name: varchar('name', { length: 100 }).notNull().unique(),
    color: varchar('color', { length: 7 }).default('#000000'),
    created_at: timestamp('created_at').defaultNow().notNull(),
    updated_at: timestamp('updated_at').defaultNow().notNull()
})

export const habitTags = pgTable('habit_tags', {
    habit_id: uuid('habit_id').references(() => habits.id, { onDelete: 'cascade' }).notNull(),
    tag_id: uuid('tag_id').references(() => tags.id, { onDelete: 'cascade' }).notNull(),
    created_at: timestamp('created_at').defaultNow().notNull()
})

export const userRelations = relations(users, ({ many }) => ({
    habits: many(habits)
}))

export const habitRelations = relations(habits, ({ one, many }) => ({
    user: one(users, {
        fields: [habits.user_id],
        references: [users.id]
    }),
    entries: many(entries),
    habitTags: many(habitTags)
}))

export const entryRelations = relations(entries, ({ one }) => ({
    habit: one(habits, {
        fields: [entries.habit_id],
        references: [habits.id]
    })
}))

export const tagsRelations = relations(tags, ({ many }) => ({
    habitTags: many(habitTags)
}))

export const habitTagsRelations = relations(habitTags, ({ one }) => ({
    habit: one(habits, {
        fields: [habitTags.habit_id],
        references: [habits.id]
    }),
    tag: one(tags, {
        fields: [habitTags.tag_id],
        references: [tags.id]
    })
}))

export type User = typeof users.$inferSelect
export type NewUser = typeof users.$inferInsert
export type Habit = typeof habits.$inferSelect
export type Entry = typeof entries.$inferSelect
export type Tag = typeof tags.$inferSelect
export type HabitTag = typeof habitTags.$inferSelect

export const userInsertSchema = createInsertSchema(users)
export const userSelectSchema = createSelectSchema(users)

export const habitInsertSchema = createInsertSchema(habits)
export const habitSelectSchema = createSelectSchema(habits)

export const entryInsertSchema = createInsertSchema(entries)
export const entrySelectSchema = createSelectSchema(entries)

export const tagInsertSchema = createInsertSchema(tags)
export const tagSelectSchema = createSelectSchema(tags)

export const habitTagInsertSchema = createInsertSchema(habitTags)
export const habitTagSelectSchema = createSelectSchema(habitTags)
