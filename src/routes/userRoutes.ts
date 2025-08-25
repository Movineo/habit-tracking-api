import {Router} from 'express'
import { authenticate } from '../middleware/auth'

const router = Router()

router.use(authenticate)

router.get('/', (req, res) => {
    res.json({ message: 'List of users' })
})

router.get('/:id', (req, res) => {
    res.json({ message: `Details of user ${req.params.id}` })
})

router.put('/:id', (req, res) => {
    res.status(200).json({ message: `User ${req.params.id} updated successfully` })
})

router.delete('/:id', (req, res) => {
    res.status(204).json({ message: 'User deleted successfully' })
})

export default router
