import { commissionType } from './commissionType';
import { localizedRichText, localizedString } from './localized';
import { notice } from './notice';
import { requiredNotice } from './requiredNotice';
import { siteSettings } from './siteSettings';
import { videoMeta } from './videoMeta';

export const schemaTypes = [localizedString, localizedRichText, siteSettings, requiredNotice, commissionType, videoMeta, notice];
