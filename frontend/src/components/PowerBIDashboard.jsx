import React from "react";
import { PowerBIEmbed } from "powerbi-client-react";
import { models } from "powerbi-client";

const PowerBIDashboard = () => {
  const embedUrl = import.meta.env.VITE_POWERBI_EMBED_URL;
  const accessToken = import.meta.env.VITE_POWERBI_ACCESS_TOKEN;
  const reportId = import.meta.env.VITE_POWERBI_REPORT_ID;

  // Debug info in console
  console.log("🔍 Power BI Embed Debug Info:");
  console.log("Embed URL:", embedUrl);
  console.log("Report ID:", reportId);
  console.log("Access Token (first 50 chars):", accessToken?.substring(0, 50) + "...");

  // Check if any required env variable missing
  if (!embedUrl || !reportId || !accessToken) {
    console.error("❌ Missing environment variables. Check your .env file inside frontend/");
    return (
      <div style={{ 
        padding: "40px", 
        textAlign: "center", 
        color: "#e74c3c",
        backgroundColor: "#fff5f5",
        borderRadius: "12px",
        border: "2px solid #e74c3c"
      }}>
        <h3>⚠️ Power BI Configuration Missing</h3>
        <p>Please check your .env file and ensure all Power BI variables are set.</p>
      </div>
    );
  }

  return (
    <div
      style={{
        height: "100%",
        width: "100%",
        position: "relative",
      }}
    >
      <PowerBIEmbed
        embedConfig={{
          type: "report",
          id: reportId,
          embedUrl: embedUrl,
          accessToken: accessToken,
          tokenType: models.TokenType.Embed,
          settings: {
            panes: {
              filters: { visible: true },
              pageNavigation: { visible: true },
            },
            background: models.BackgroundType.Transparent,
            layoutType: models.LayoutType.Custom,
            customLayout: {
              displayOption: models.DisplayOption.FitToWidth
            }
          },
        }}
        eventHandlers={
          new Map([
            [
              "loaded",
              () => {
                console.log("✅ Power BI report loaded successfully");
              },
            ],
            [
              "rendered",
              () => {
                console.log("🎨 Power BI report rendered on screen");
              },
            ],
            [
              "error",
              (event) => {
                console.error("❌ Power BI Embed Error:", event.detail);
              },
            ],
            [
              "tokenExpired",
              () => {
                console.warn("⚠️ Power BI token expired — you need to refresh it!");
              },
            ],
          ])
        }
        cssClassName="powerbi-embed"
        getEmbeddedComponent={(report) => {
          console.log("🧠 Embedded Power BI Report Instance:", report);
        }}
      />
      
      <style>{`
        .powerbi-embed iframe {
          width: 100% !important;
          height: 100% !important;
          border: none !important;
        }
        
        .powerbi-embed {
          width: 100% !important;
          height: 100% !important;
        }
      `}</style>
    </div>
  );
};

export default PowerBIDashboard;