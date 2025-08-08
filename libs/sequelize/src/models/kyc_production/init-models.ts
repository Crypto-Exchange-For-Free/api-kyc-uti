import type { Sequelize } from 'sequelize';
import { black_list } from './black_list';
import type {
  black_listAttributes,
  black_listCreationAttributes,
} from './black_list';
import { kyc_list } from './kyc_list';
import type {
  kyc_listAttributes,
  kyc_listCreationAttributes,
} from './kyc_list';

export { black_list, kyc_list };

export type {
  black_listAttributes,
  black_listCreationAttributes,
  kyc_listAttributes,
  kyc_listCreationAttributes,
};

export function initKYCModels(sequelize: Sequelize) {
  black_list.initModel(sequelize);
  kyc_list.initModel(sequelize);

  return {
    black_list: black_list,
    kyc_list: kyc_list,
  };
}
