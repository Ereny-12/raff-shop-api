require("dotenv").config();

const chalk = require("chalk");
const app = require("./app");
const connectDB = require("./config/connectDB");

const PORT = process.env.PORT || 3000;

// connect to the database first, then start listening
connectDB();

app.listen(PORT, () => {
  console.log(chalk.cyan(`Server is listening on port ${PORT}`));
});
