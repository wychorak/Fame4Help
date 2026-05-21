const appJson = require("./app.json");

module.exports = ({ config }) => ({
  ...appJson.expo,
  ...config,
  extra: {
    ...appJson.expo.extra,
    ...config.extra,
    apiUrl: process.env.EXPO_PUBLIC_API_URL ?? appJson.expo.extra.apiUrl,
    googleWebClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ?? appJson.expo.extra.googleWebClientId,
    googleIosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID ?? appJson.expo.extra.googleIosClientId
  }
});
