import { spaces } from '@kyc-zozitech/sequelize';
import { uid } from 'uid';
export const getUrl = async (
  file: string,
  uid_user: string,
  type: 'user-photo' | 'document-photo'
) => {
  try {
    const buf = Buffer.from(
      file.replace(/^data:image\/\w+;base64,/, ''),
      'base64'
    );
    const spaceParmas = {
      Bucket: process.env.SPACES_BUCKET,
      Key: `kyc-${uid_user}-${type}-${uid()}`,
      Body: buf,
      ACL: 'public-read',
      ContentEncoding: 'base64',
      ContentType: 'image/*',
    };
    return spaces
      .upload(spaceParmas)
      .promise()
      .then((res) => res.Location);
  } catch (error) {
    console.log(error);
  }
};
