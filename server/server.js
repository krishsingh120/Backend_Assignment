import dotenv from "dotenv";
import app from "./src/app.js";
import { connectDB } from "./src/config/db.js";

dotenv.config();

const PORT = process.env.PORT || 5000;

const start = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`✓ Server running on http://localhost:${PORT}`);
      console.log(`✓ Docs: http://localhost:${PORT}/api/docs`);
    });
  } catch (error) {
    console.error("✗ Failed to start:", error.message);
    process.exit(1);
  }
};

start();
