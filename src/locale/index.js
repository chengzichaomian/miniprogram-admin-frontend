import { createI18n } from 'vue-i18n';
import en from './en-US';
import zh from './zh-CN';
import { getLocale } from '../utils/assist';

const locale = getLocale().replace('-', '_');

export default createI18n({
  legacy: false,
  locale: ['en_US', 'zh_CN'].includes(locale) ? locale : 'en_US',
  fallbackLocale: 'en_US',
  messages: { en_US: en, zh_CN: zh }
});
