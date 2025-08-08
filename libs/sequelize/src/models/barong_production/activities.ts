import * as Sequelize from 'sequelize';
import { DataTypes, Model, Optional } from 'sequelize';

export interface activitiesAttributes {
  id: number;
  user_id: number;
  target_uid?: string;
  category?: string;
  user_ip: string;
  user_ip_country?: string;
  user_agent: string;
  topic: string;
  action: string;
  result: string;
  data?: string;
  created_at?: Date;
}

export type activitiesPk = "id";
export type activitiesId = activities[activitiesPk];
export type activitiesOptionalAttributes = "id" | "target_uid" | "category" | "user_ip_country" | "data" | "created_at";
export type activitiesCreationAttributes = Optional<activitiesAttributes, activitiesOptionalAttributes>;

export class activities extends Model<activitiesAttributes, activitiesCreationAttributes> implements activitiesAttributes {
  id!: number;
  user_id!: number;
  target_uid?: string;
  category?: string;
  user_ip!: string;
  user_ip_country?: string;
  user_agent!: string;
  topic!: string;
  action!: string;
  result!: string;
  data?: string;
  created_at?: Date;


  static initModel(sequelize: Sequelize.Sequelize): typeof activities {
    activities.init({
    id: {
      autoIncrement: true,
      type: DataTypes.BIGINT,
      allowNull: false,
      primaryKey: true
    },
    user_id: {
      type: DataTypes.BIGINT,
      allowNull: false
    },
    target_uid: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    category: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    user_ip: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    user_ip_country: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    user_agent: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    topic: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    action: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    result: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    data: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'activities',
    timestamps: false,
    indexes: [
      {
        name: "PRIMARY",
        unique: true,
        using: "BTREE",
        fields: [
          { name: "id" },
        ]
      },
      {
        name: "index_activities_on_user_id",
        using: "BTREE",
        fields: [
          { name: "user_id" },
        ]
      },
      {
        name: "index_activities_on_target_uid",
        using: "BTREE",
        fields: [
          { name: "target_uid" },
        ]
      },
    ]
  });
  return activities;
  }
}
