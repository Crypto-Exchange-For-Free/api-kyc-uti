import {
  barongModel,
  black_list,
  kyc_list,
  kyc_listAttributes,
  labels,
  members,
  users,
} from '@kyc-zozitech/sequelize';
import { RequestCustom } from '@kyc-zozitech/shared';
import { toLower, toNumber, toString } from 'lodash';
import { Response } from 'express';
import { Op } from 'sequelize';

export class KYCAdminController {
  async getListKYC(req: RequestCustom, res: Response) {
    try {
      const { page, size, status } = req.query;

      let offset = toNumber(page) * toNumber(size);
      if (!(page && size)) {
        offset = 1;
      }
      if (
        !['process', 'failed', 'verify', 'criminal'].includes(
          toString(status).trim()
        )
      ) {
        throw new Error('status invalid');
      }

      const kycs = await kyc_list.findAndCountAll({
        offset: offset,
        limit: size ? toNumber(size) : 1,
        where: {
          status: status,
        },
        order: [['update_at', 'desc']],
      });
      const uids = kycs.rows.map(
        (item) => (item.toJSON() as kyc_listAttributes).uid
      );
      const users = await barongModel.users.findAll({
        where: {
          uid: {
            [Op.in]: [...uids],
          },
        },
        order: [['uid', 'asc']],
      });

      const response_list = kycs.rows.map((kyc) => {
        const email = users.find((item) => item.uid === kyc.uid).email;
        return {
          ...kyc.toJSON(),
          email,
        };
      });
      return res.status(200).send({
        users: response_list,
        total: kycs.count,
      });
    } catch (error) {
      return res.status(500).send({
        message: 'get list kyc failed',
        error: error.message,
      });
    }
  }
  async getUserKYC(req: RequestCustom, res: Response) {
    try {
      const { uid, update_at } = req.query;
      if (!uid) {
        throw new Error('uid is not empty');
      }

      const kycs = await kyc_list.findAndCountAll({
        where: { uid: uid },
        order: [['update_at', 'desc']],
      });
      const user_Info = await barongModel.users.findOne({
        where: { uid: uid },
        attributes: ['email'],
      });
      const { uid: uid_black } = (await black_list.findOne({
        where: {
          uid: uid,
        },
      })) || { uid_black: undefined };
      let kyc_index = kycs.rows.findIndex(
        (item) =>
          new Date(item.update_at).getTime() ===
          new Date(toString(update_at)).getTime()
      );

      let old_photo = '';
      if (kyc_index != -1 && kyc_index != kycs.rows.length - 1) {
        old_photo = kycs.rows[kyc_index + 1].user_photo;
      } else {
        kyc_index = 0;
      }
      return res.status(200).send({
        ...kycs.rows[kyc_index].toJSON(),
        email: user_Info.email,
        status: uid_black ? 'criminal' : kycs.rows[kyc_index].status,
        total_submit: kycs.count,
        old_photo,
      });
    } catch (error) {
      console.log(error.message);

      return res.status(500).send({
        message: 'get user kyc failed',
      });
    }
  }
  async updateStatus(req: RequestCustom, res: Response) {
    try {
      const { uid, status, update_at, reason } = req.body;
      if (!uid) {
        throw new Error('uid is not empty');
      }
      if (
        !['process', 'failed', 'verify', 'criminal'].includes(toString(status))
      ) {
        throw new Error('status invalid');
      }

      if (toString(status) === 'verify') {
        const checked = await users.update(
          {
            level: 2,
            updated_at: new Date(),
          },
          {
            returning: true,
            where: {
              uid: uid,
            },
          }
        );
        if (!checked[1]) {
          throw new Error('update level user failed');
        }
        const { id: user_id } = await users.findOne({
          where: {
            uid: uid,
          },
        });

        const [, isUpdateMember] = await members.update(
          {
            level: 2,
            updated_at: new Date(),
          },
          {
            returning: true,
            where: {
              uid: uid,
            },
          }
        );
        if (!isUpdateMember) {
          throw new Error('update level member failed');
        }

        await labels.create({
          user_id: user_id,
          key: 'phone',
          value: 'verified',
          scope: 'private',
          created_at: new Date(),
          updated_at: new Date(),
        });
      }
      const newDate = new Date();
      const [, isCreated] = await kyc_list.update(
        {
          status: status == 'criminal' ? 'failed' : status,
          update_at: newDate,
          reason: reason,
        },
        {
          returning: true,
          where: {
            uid: uid,
            update_at: update_at,
          },
        }
      );
      if (!isCreated) {
        throw new Error('update status kyc  is not created');
      }
      if (status === 'criminal') {
        const { uid: user_id } = (await black_list.findOne({
          where: {
            uid: uid,
          },
        })) || { user_id: undefined };
        if (!user_id) {
          const kyc_info = await kyc_list.findOne({
            where: {
              uid: uid,
              update_at: newDate,
            },
          });
          await black_list.create({
            uid: uid,
            type: 'admin checking',
            reason: reason,
            user_ip: kyc_info.user_ip,
            document_number: kyc_info.document_number,
            document_photo: kyc_info.photo_document,
            user_photo: kyc_info.user_photo,
            update_at: newDate,
          });
        }
      }
      return res.status(201).send({
        message: `update status kyc ${uid} successfully`,
      });
    } catch (error) {
      console.log(error.message);
      return res.status(500).send({
        message: 'Server error',
      });
    }
  }
  async searchKYC(req: RequestCustom, res: Response) {
    try {
      const { value, type } = req.query;
      if (!toString(value).trim()) {
        throw new Error('search is empty');
      }
      if (!['email', 'uid'].includes(toString(type))) {
        throw new Error('type search incorrect');
      }

      if (type == 'uid') {
        const kycs = await kyc_list.findAndCountAll({
          where: {
            [Op.or]: [{ uid: { [Op.like]: '%' + value + '%' } }],
          },
          order: [['update_at', 'desc']],
        });
        return res.status(200).send({
          users: kycs.rows,
          total: kycs.count,
        });
      }
      const users = await barongModel.users.findAll({
        where: {
          [Op.or]: [
            { email: { [Op.like]: '%' + toLower(toString(value)) + '%' } },
          ],
        },
        attributes: ['uid', 'email'],
      });

      const uids = users.map(
        (item) => (item.toJSON() as kyc_listAttributes).uid
      );

      const kycs = await kyc_list.findAndCountAll({
        where: {
          uid: {
            [Op.in]: [...uids],
          },
        },
        order: [['update_at', 'desc']],
      });

      const response_list = kycs.rows.map((kyc) => {
        const info_kyc = users.find((user) => kyc.uid === user.uid);
        return {
          ...kyc.toJSON(),
          email: info_kyc.email,
        };
      });
      return res.status(200).send({
        users: response_list,
        total: response_list.length,
      });
    } catch (error) {
      console.log(error);
      return res.status(500).send({
        message: 'search incorrect',
      });
    }
  }

  async getBlackList(req: RequestCustom, res: Response) {
    const { page, size } = req.query;

    let offset = toNumber(page) * toNumber(size);
    if (!(page && size)) {
      offset = 1;
    }
    const blacks = await black_list.findAndCountAll({
      offset: offset,
      limit: size ? toNumber(size) : 1,
      order: [['uid', 'asc']],
    });
    return res.status(200).send({
      users: blacks.rows,
      total: blacks.count,
    });
  }
  async searchBlackListKYC(req: RequestCustom, res: Response) {
    try {
      const { uid } = req.query;
      if (!toString(uid).trim()) {
        throw new Error('search is empty');
      }

      const kycs = await black_list.findAndCountAll({
        where: {
          [Op.or]: [{ uid: { [Op.like]: '%' + uid + '%' } }],
        },
        order: [['update_at', 'desc']],
      });
      return res.status(200).send({
        users: kycs.rows,
        total: kycs.count,
      });
    } catch (error) {
      console.log(error);
      return res.status(500).send({
        message: 'search incorrect',
      });
    }
  }

  async deleteUserInBlacklist(req: RequestCustom, res: Response) {
    try {
      const { uid } = req.query;
      if (!uid) {
        throw new Error('uid is  empty');
      }
      await black_list.destroy({
        where: {
          uid: uid,
        },
      });
      return res.status(200).send({
        message: 'remove user in black list successfully',
      });
    } catch (error) {
      return res.status(500).send({
        message: 'remove user in black list failed',
      });
    }
  }
}
