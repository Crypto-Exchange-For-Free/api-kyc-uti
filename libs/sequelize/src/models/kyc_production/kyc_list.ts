import * as Sequelize from 'sequelize';
import { DataTypes, Model, Optional } from 'sequelize';

export interface kyc_listAttributes {
  id: number;
  uid: string;
  fullname: string;
  document: string;
  nationality: string;
  document_number: string;
  residential_address: string;
  city: string;
  country: string;
  postal_code: number;
  date_of_birth: string;
  photo_document: string;
  user_photo: string;
  status?: string;
  update_at: Date;
  reason?: string;
  user_ip: string;
  repeat_ip?: string;
}

export type kyc_listPk = 'id';
export type kyc_listId = kyc_list[kyc_listPk];
export type kyc_listOptionalAttributes = 'id' | 'status' | 'reason';
export type kyc_listCreationAttributes = Optional<
  kyc_listAttributes,
  kyc_listOptionalAttributes
>;

export class kyc_list
  extends Model<kyc_listAttributes, kyc_listCreationAttributes>
  implements kyc_listAttributes {
  id!: number;
  uid!: string;
  fullname!: string;
  document!: string;
  nationality!: string;
  document_number!: string;
  residential_address!: string;
  city!: string;
  country!: string;
  postal_code!: number;
  date_of_birth!: string;
  photo_document!: string;
  user_photo!: string;
  status?: string;
  update_at!: Date;
  reason?: string;
  user_ip: string;
  repeat_ip?: string;
  static initModel(sequelize: Sequelize.Sequelize): typeof kyc_list {
    kyc_list.init(
      {
        id: {
          autoIncrement: true,
          type: DataTypes.BIGINT,
          allowNull: false,
          primaryKey: true,
        },
        user_ip: {
          type: DataTypes.STRING(200),
          allowNull: true,
        },
        repeat_ip: {
          type: DataTypes.STRING(1000),
          allowNull: true,
        },
        uid: {
          type: DataTypes.STRING(32),
          allowNull: false,
        },
        fullname: {
          type: DataTypes.STRING(100),
          allowNull: false,
        },
        document: {
          type: DataTypes.STRING(200),
          allowNull: false,
        },
        nationality: {
          type: DataTypes.STRING(100),
          allowNull: false,
        },
        document_number: {
          type: DataTypes.STRING(100),
          allowNull: false,
        },
        residential_address: {
          type: DataTypes.STRING(200),
          allowNull: false,
        },
        city: {
          type: DataTypes.STRING(200),
          allowNull: false,
        },
        country: {
          type: DataTypes.STRING(100),
          allowNull: false,
        },
        postal_code: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        date_of_birth: {
          type: DataTypes.DATEONLY,
          allowNull: false,
        },
        photo_document: {
          type: DataTypes.STRING(200),
          allowNull: false,
        },
        user_photo: {
          type: DataTypes.STRING(200),
          allowNull: false,
        },
        status: {
          type: DataTypes.STRING(45),
          allowNull: true,
          defaultValue: 'process',
        },
        update_at: {
          type: DataTypes.DATE,
          allowNull: false,
        },
        reason: {
          type: DataTypes.STRING(200),
          allowNull: true,
        },
      },
      {
        sequelize,
        tableName: 'kyc_list',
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
    return kyc_list;
  }
}
