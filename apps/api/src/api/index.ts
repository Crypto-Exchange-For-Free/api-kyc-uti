import * as express from 'express';
import adminRouter from 'libs/kyc/src/lib/routes/admin';
import userRouter from 'libs/kyc/src/lib/routes/user';
import { checkSuperAdmin } from './../middlewares/checkSuperAdmin';

const router = express.Router();

router.use('/private/newKyc', userRouter);

router.use('/admin', checkSuperAdmin, adminRouter);

export default router;
