import type { Sequelize } from 'sequelize';
import { members } from './members';
import type { membersAttributes, membersCreationAttributes } from './members';

export { members };

export type { membersAttributes, membersCreationAttributes };

export function initPeatioModels(sequelize: Sequelize) {
  members.initModel(sequelize);

  return {
    members: members,
  };
}
