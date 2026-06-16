import "dotenv/config";

const dev = {
  app: {
    port: process.env.PORT || 8080,
  },
  db: {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    name: process.env.DB_NAME,
    cert: process.env.MYSQL_CA_CERT,
  },

  cloudinary: {
    cloudName: process.env.CLOUD_NAME,
    api_key: process.env.API_KEY,
    api_secret: process.env.API_SECRET,
  },
  limit: {
    maxJsonSize: "50mb",
  },
};

export default dev;
