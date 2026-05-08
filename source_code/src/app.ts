import express from 'express';
import cors from 'cors';

import exportRoutes from './routes/export.routes';

const app = express();

app.use(cors());

app.use(express.json());

app.use('/', exportRoutes);

export default app;