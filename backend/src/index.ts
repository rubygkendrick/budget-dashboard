// Entry point for the Express server: registers middleware and mounts all API routes.
import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import authRouter from './routes/auth';
import accountsRouter from './routes/accounts';
import categoriesRouter from './routes/categories';
import transactionsRouter from './routes/transactions';
import recurringRouter from './routes/recurring';
import budgetsRouter from './routes/budgets';
import goalsRouter from './routes/goals';
import reportsRouter from './routes/reports';
import chatRouter from './routes/chat';
import dashboardRouter from './routes/dashboard';
import conversationsRouter from './routes/conversations';


dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

app.use(cors())
app.use(express.json())
app.use('/api/auth', authRouter);
app.use('/api/accounts', accountsRouter);
app.use('/api/categories', categoriesRouter);
app.use('/api/transactions', transactionsRouter);
app.use('/api/recurring', recurringRouter);
app.use('/api/budgets', budgetsRouter);
app.use('/api/goals', goalsRouter);
app.use('/api/reports', reportsRouter);
app.use('/api/chat', chatRouter);
app.use('/api/dashboard', dashboardRouter);
app.use('/api/conversations', conversationsRouter);

app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Budget app backend is running!' })
})

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})