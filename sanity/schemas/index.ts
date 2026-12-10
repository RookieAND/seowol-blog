import { commissionType } from './commissionType';
import { localizedString, localizedText } from './localized';
import { notice } from './notice';
import { requiredNotice } from './requiredNotice';
import { siteSettings } from './siteSettings';
import { videoMeta } from './videoMeta';

export const schemaTypes = [localizedString, localizedText, siteSettings, requiredNotice, commissionType, videoMeta, notice];
