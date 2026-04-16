import { PowerBIEmbed } from 'powerbi-client-react';
import { models } from 'powerbi-client';

const PowerBIReport = () => {
  return (
    <PowerBIEmbed
      embedConfig={{
        type: 'report',   // Embed a Power BI report
        id: import.meta.env.VITE_POWERBI_REPORT_ID,
        embedUrl: import.meta.env.VITE_POWERBI_EMBED_URL,
        accessToken: import.meta.env.VITE_POWERBI_ACCESS_TOKEN,
        tokenType: models.TokenType.Embed,
        settings: {
          panes: {
            filters: { visible: false },
            pageNavigation: { visible: true }
          }
        }
      }}
      cssClassName="report-style-class"
    />
  );
};

export default PowerBIReport;
