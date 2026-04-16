import { models } from 'powerbi-client';

export const reportConfig = {
  type: 'report',
  tokenType: models.TokenType.Embed,
  accessToken: process.env.REACT_APP_POWERBI_ACCESS_TOKEN,
  embedUrl: process.env.REACT_APP_POWERBI_EMBED_URL,
  id: process.env.REACT_APP_POWERBI_REPORT_ID,
  permissions: models.Permissions.All,
  viewMode: models.ViewMode.View,
};
