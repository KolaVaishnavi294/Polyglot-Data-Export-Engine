import { Router } from 'express';

import {

  createExport,

  downloadExport,

  benchmark

} from '../controllers/export.controller';

const router = Router();

router.post(
  '/exports',
  createExport
);

router.get(
  '/exports/:exportId/download',
  downloadExport
);

router.get(
  '/exports/benchmark',
  benchmark
);

export default router;