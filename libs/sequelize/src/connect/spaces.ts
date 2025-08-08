import { SpaceConfig } from '@kyc-zozitech/shared';
import * as aws from 'aws-sdk';
import * as dotenv from 'dotenv';
dotenv.config();
export const spaces = (() => {
  try {
    const spacesEndpoint = new aws.Endpoint(process.env.SPACES_URL);
    const space = new aws.S3({
      endpoint: spacesEndpoint,
      ...SpaceConfig,
    });
    console.log('Connection spaces digital ocean successfully');
    return space;
  } catch (error) {
    console.log(error);
    return null;
  }
})();
