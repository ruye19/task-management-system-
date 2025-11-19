const { Pool } = require('pg');
const dotenv = require("dotenv")
dotenv.config()

const dbcon = new Pool({
  user: process.env.DB_USER || process.env.USER,
  database: process.env.DB_NAME || process.env.DATABASE,
  host: process.env.DB_HOST || process.env.HOST,
  password: process.env.DB_PASSWORD || process.env.PASSWORD,
  port: process.env.DB_PORT || 5432,
  max: 10, // Maximum number of clients in the pool
})

module.exports = dbcon;
