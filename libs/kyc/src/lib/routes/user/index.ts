import * as express from 'express';
import { KYCController } from '../../controllers/kyc.controller';

const userRouter = express.Router();
const controller = new KYCController();
userRouter.get('/status', controller.getStatus);
userRouter.patch('/submit', controller.handleKYC);

export default userRouter;
