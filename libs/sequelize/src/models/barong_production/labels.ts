import * as Sequelize from 'sequelize';
import { DataTypes, Model, Optional } from 'sequelize';

export interface labelsAttributes {
  id: number;
  user_id: number;
  key: string;
  value: string;
  scope: string;
  description?: string;
  created_at: Date;
  updated_at: Date;
}

export type labelsPk = "id";
export type labelsId = labels[labelsPk];
export type labelsOptionalAttributes = "id" | "scope" | "description";
export type labelsCreationAttributes = Optional<labelsAttributes, labelsOptionalAttributes>;

export class labels extends Model<labelsAttributes, labelsCreationAttributes> implements labelsAttributes {
  id!: number;
  user_id!: number;
  key!: string;
  value!: string;
  scope!: string;
  description?: string;
  created_at!: Date;
  updated_at!: Date;


  static initModel(sequelize: Sequelize.Sequelize): typeof labels {
    labels.init({
    id: {
      autoIncrement: true,
      type: DataTypes.BIGINT,
      allowNull: false,
      primaryKey: true
    },
    user_id: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: false
    },
    key: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    value: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    scope: {
      type: DataTypes.STRING(255),
      allowNull: false,
      defaultValue: "public"
    },
    description: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: false
    },
    updated_at: {
      type: DataTypes.DATE,
      allowNull: false
    }
  }, {
    sequelize,
    tableName: 'labels',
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
        name: "index_labels_on_user_id_and_key_and_scope",
        unique: true,
        using: "BTREE",
        fields: [
          { name: "user_id" },
          { name: "key" },
          { name: "scope" },
        ]
      },
      {
        name: "index_labels_on_user_id",
        using: "BTREE",
        fields: [
          { name: "user_id" },
        ]
      },
    ]
  });
  return labels;
  }
}
