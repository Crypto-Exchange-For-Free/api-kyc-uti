import * as express from 'express';
import { KYCAdminController } from '../../controllers/kyc.admin.controller';

const adminRouter = express.Router();
const controller = new KYCAdminController();
adminRouter.get('/list', controller.getListKYC);
adminRouter.get('/search', controller.searchKYC);
adminRouter.put('/status', controller.updateStatus);
adminRouter.get('/user', controller.getUserKYC);
adminRouter.get('/black-list', controller.getBlackList);
adminRouter.get('/black-list/search', controller.searchBlackListKYC);
adminRouter.delete('/black-list', controller.deleteUserInBlacklist);
export default adminRouter;
