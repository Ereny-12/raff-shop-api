const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    const connection = await mongoose.connect(process.env.DATABASE_URL);

    console.log(
      `Database connected on host ${connection.connection.host}, database name ${connection.connection.name}`
    );
  } catch (error) {
    console.log(`Database connection failed: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
