import { Router } from "express"

const router = Router()

router.get('/', (req, res) => {
    res.json({ message: 'List of habits' })
})

router.get('/:id', (req, res) => {
    res.json({ message: `Details of habit ${req.params.id}` })
})

router.post('/', (req, res) => {
    res.status(201).json({ message: 'Habit created successfully' })
})

router.delete('/:id', (req, res) => {
    res.status(204).json({ message: 'Habit deleted successfully' })
})

router.post('/:id/complete', (req, res) => {
    res.status(200).json({ message: `Habit ${req.params.id} marked as complete` })
})

export default router
