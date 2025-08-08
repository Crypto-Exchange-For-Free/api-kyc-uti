import type { Sequelize } from 'sequelize';
import { activities } from './activities';
import type {
  activitiesAttributes,
  activitiesCreationAttributes,
} from './activities';
import { labels } from './labels';
import type { labelsAttributes, labelsCreationAttributes } from './labels';
import { users } from './users';
import type { usersAttributes, usersCreationAttributes } from './users';

export { activities, labels, users };

export type {
  activitiesAttributes,
  activitiesCreationAttributes,
  labelsAttributes,
  labelsCreationAttributes,
  usersAttributes,
  usersCreationAttributes,
};

export function initBarongModels(sequelize: Sequelize) {
  activities.initModel(sequelize);
  labels.initModel(sequelize);
  users.initModel(sequelize);

  return {
    activities: activities,
    labels: labels,
    users: users,
  };
}
