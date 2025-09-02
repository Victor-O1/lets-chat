import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import { createClient } from "redis";
import userRoutes from "./routes/user.js";
import { connectRabbitMQ } from "./config/rabbitmq.js";
dotenv.config();
connectDB();
connectRabbitMQ();
export const redisClient = createClient({ url: process.env.REDIS_URL });
redisClient
    .connect()
    .then(() => {
    console.log("Connected to Redis");
})
    .catch((err) => {
    console.error("Could not connect to Redis", err.message);
});
const app = express();
app.use(express.json());
app.use("/api/v1", userRoutes);
const PORT = process.env.PORT || 5001;
app.use(cors());
app.use(express.json()); // to read the JSON body of the POST requests
app.get("/", (req, res) => {
    res.send("User service is running");
});
app.listen(PORT, () => {
    console.log(`User service is running on port ${PORT}`);
});
//# sourceMappingURL=index.js.map