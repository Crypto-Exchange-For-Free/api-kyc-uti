import * as Sequelize from 'sequelize';
import { DataTypes, Model, Optional } from 'sequelize';

export interface black_listAttributes {
  id: number;
  uid: string;
  document_number: string;
  reason?: string;
  user_ip: string;
  user_photo: string;
  document_photo: string;
  type: string;
  repeat_number?: string;
  update_at: Date;
}

export type black_listPk = 'id';
export type black_listId = black_list[black_listPk];
export type black_listOptionalAttributes = 'id' | 'reason';
export type black_listCreationAttributes = Optional<
  black_listAttributes,
  black_listOptionalAttributes
>;

export class black_list
  extends Model<black_listAttributes, black_listCreationAttributes>
  implements black_listAttributes {
  id!: number;
  uid!: string;
  document_number!: string;
  reason?: string;
  user_ip!: string;
  user_photo!: string;
  document_photo!: string;
  type!: string;
  repeat_number?: string;
  update_at: Date;

  static initModel(sequelize: Sequelize.Sequelize): typeof black_list {
    black_list.init(
      {
        id: {
          autoIncrement: true,
          type: DataTypes.INTEGER,
          allowNull: false,
          primaryKey: true,
        },
        uid: {
          type: DataTypes.STRING(32),
          allowNull: false,
        },
        repeat_number: {
          type: DataTypes.STRING(1000),
          allowNull: true,
        },
        document_number: {
          type: DataTypes.STRING(100),
          allowNull: false,
        },
        update_at: {
          type: DataTypes.DATE,
          allowNull: false,
        },
        reason: {
          type: DataTypes.STRING(200),
          allowNull: true,
        },
        user_ip: {
          type: DataTypes.STRING(100),
          allowNull: false,
        },
        user_photo: {
          type: DataTypes.STRING(200),
          allowNull: false,
        },
        document_photo: {
          type: DataTypes.STRING(200),
          allowNull: false,
        },
        type: {
          type: DataTypes.STRING(200),
          allowNull: false,
        },
      },
      {
        sequelize,
        tableName: 'black_list',
        timestamps: false,
        indexes: [
          {
            name: 'PRIMARY',
            unique: true,
            using: 'BTREE',
            fields: [{ name: 'id' }],
          },
        ],
      }
    );
    return black_list;
  }
}
