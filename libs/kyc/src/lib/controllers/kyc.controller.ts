import { Response } from 'express';
import {
  RequestKYCBody,
  RequestCustom,
  typeStatusKYC,
} from '@kyc-zozitech/shared';
import { black_list, kyc_list } from '@kyc-zozitech/sequelize';
import { getUrl } from '../services/upload';
import { Op } from 'sequelize';
import { startCase } from 'lodash';
import * as requestIp from 'request-ip';
export class KYCController {
  async handleKYC(req: RequestCustom, res: Response) {
    try {
      const { uid } = req.session;
      const {
        nationality,
        residential_address,
        city,
        postal_code,
        user_photo,
        photo_document,
        country,
        document,
        date_of_birth,
        document_number,
      }: RequestKYCBody = req.body;

      if (!uid) {
        throw new Error('uid is empty');
      }
      if (
        !(
          nationality &&
          residential_address &&
          country &&
          city &&
          postal_code &&
          user_photo &&
          photo_document &&
          document &&
          date_of_birth &&
          document_number
        )
      ) {
        throw new Error('attributes of request is not empty');
      }
      const clientIp = requestIp.getClientIp(req) || '';

      const urlUserPhoto = await getUrl(user_photo, uid, 'user-photo');
      const urlPhotoDocument = await getUrl(
        photo_document,
        uid,
        'document-photo'
      );
      const { uid: uid_black_list } = (await black_list.findOne({
        where: {
          uid: uid,
        },
      })) || { uid_black_list: undefined };

      if (uid_black_list) {
        throw new Error('user in black list');
      }
      const { uid: uid_repeat } = (await kyc_list.findOne({
        where: {
          document_number: document_number,
          uid: {
            [Op.notLike]: '%' + uid + '%',
          },
        },
      })) || { uid_repeat: undefined };
      const newDate = new Date();
      if (uid_repeat) {
        const reason = `Your ${startCase(document)} number is exist`;
        await black_list.create({
          document_number: document_number,
          document_photo: urlPhotoDocument,
          user_photo: urlUserPhoto,
          type: 'system checking',
          uid: uid,
          reason: reason,
          user_ip: clientIp,
          repeat_number: uid_repeat,
          update_at: newDate,
        });

        await kyc_list.create({
          ...req.body,
          photo_document: urlPhotoDocument,
          user_photo: urlUserPhoto,
          update_at: newDate,
          uid,
          status: 'failed',
          user_ip: clientIp,
          reason: reason,
        });
      } else {
        const uids_ip = await kyc_list.findAll({
          where: {
            user_ip: clientIp,
            uid: {
              [Op.notLike]: '%' + uid + '%',
            },
          },
        });
        const new_uids = [...new Set(uids_ip.map((item) => item.uid))];
        await kyc_list.create({
          ...req.body,
          photo_document: urlPhotoDocument,
          user_photo: urlUserPhoto,
          update_at: newDate,
          uid,
          status: 'process',
          user_ip: clientIp,
          repeat_ip: new_uids.join(','),
        });
      }

      return res.status(201).send({
        message: 'upload kyc successfully',
      });
    } catch (error) {
      console.log(error);
      return res.status(500).send({
        message: error.message,
      });
    }
  }

  async getStatus(req: RequestCustom, res: Response) {
    try {
      const { uid } = req.session;
      if (!uid) {
        return res.status(403).send({
          message: 'uid is  empty',
        });
      }
      const {
        uid: uid_black,
        reason: reason_black,
      } = (await black_list.findOne({
        where: {
          uid: uid,
        },
      })) || { uid_black: undefined };

      if (uid_black) {
        return res.status(200).send({
          status: 'blocked',
          reason: reason_black,
        });
      }
      const kycs = await kyc_list.findAll({
        where: {
          uid: uid,
        },
        order: [['update_at', 'desc']],
      });
      const {
        status,
        reason,
        fullname,
        nationality,
        residential_address,
        city,
        document_number,
      } = kycs[0] || {
        status: undefined,
        reason: undefined,
        nationality: '',
        residential_address: '',
        city: '',
        document_number: '',
      };

      if (!status) {
        return res.status(200).send({
          status: 'unsent',
        });
      }
      return res.status(200).send({
        status,
        reason,
        fullname,
        nationality,
        residential_address,
        city,
        document_number,
      });
    } catch (error) {
      console.log(error);
      return res.status(500).send({
        message: 'get status failed',
        error: error.message,
      });
    }
  }
}
