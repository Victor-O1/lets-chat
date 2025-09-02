import { generateToken } from "../config/generateToken.js";
import { publishToQueue } from "../config/rabbitmq.js";
import TryCatch from "../config/TryCatch.js";
import { redisClient } from "../index.js";
import { User } from "../model/user.js";
export const loginUser = TryCatch(async (req, res) => {
    const { email } = req.body;
    const rateLimitKey = `otp:ratelimit:${email}`;
    const rateLimit = await redisClient.get(rateLimitKey);
    if (rateLimit) {
        return res.status(429).json({
            message: "Too many requests. Please wait a minute before requesting a new OTP again.",
        });
    }
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpKey = `otp:${email}`;
    //> Storing OTP and rate limit in Redis
    await redisClient.set(otpKey, otp, {
        EX: 300, // OTP expiry time in seconds (5 minutes)
    });
    await redisClient.set(rateLimitKey, "true", {
        EX: 60, // Rate limit duration in seconds (1 minute)
    });
    //> Sending OTP to RabbitMQ
    const message = {
        to: email,
        subject: "Your OTP Code",
        body: `Your OTP code is ${otp}. It is valid for 5 minutes.`,
    };
    await publishToQueue("send-otp", message);
    res.status(200).json({ message: "OTP sent successfully to your mail" });
    //> THIS WORK IS ALREADY DONE IN MAIL SERVICE CONSUMER
    //   const channel = await amqp.connect({
    //     hostname: process.env.RABBITMQ_HOST,
    //     port: parseInt(process.env.RABBITMQ_PORT || "5672", 10),
    //     username: process.env.RABBITMQ_USER,
    //     password: process.env.RABBITMQ_PASSWORD,
    //     protocol: "amqp",
    //   }).then(conn => conn.createChannel());
    //   const queueName = "send-otp";
    //     await channel.assertQueue(queueName, { durable: true });
    //     channel.sendToQueue(queueName, Buffer.from(JSON.stringify(message)), { persistent: true });
    //     // Acknowledge message sent
    //     console.log(`📨 OTP message sent to RabbitMQ for ${email}`)
    //> Alternative: Send OTP directly via email (without RabbitMQ)
    // await sendOTPViaEmail(email, otp)
    //   .then(() => {
    //     console.log(`📧 OTP email sent to ${email}`)
    //    })
    //   .catch((error) => {
    //     console.error("Failed to send OTP email: ", error);
    //     return res.status(500).json({ message: "Failed to send OTP email" });
    //
});
export const verifyUser = TryCatch(async (req, res) => {
    const { email, otp, password } = req.body;
    if (!email || !otp || !password) {
        return res
            .status(400)
            .json({ message: "Email, OTP and password are required" });
    }
    const otpKey = `otp:${email}`;
    const storedOtp = await redisClient.get(otpKey);
    if (!storedOtp || storedOtp !== otp) {
        return res.status(400).json({ message: "Invalid or expired OTP" });
    }
    await redisClient.del(otpKey);
    let user = await User.findOne({ email: email });
    if (!user) {
        const name = email.split("@")[0];
        const pic = "https://api.dicebear.com/7.x/initials/svg?seed=" + name;
        // could use gravatar also
        user = await User.create({
            name: name,
            email: email,
            pic: pic,
            password: password,
        });
    }
    const token = generateToken(user);
    return res
        .status(200)
        .json({ message: "User verified successfully", token, user });
});
export const myProfile = TryCatch(async (req, res) => {
    const user = req.user;
    res.status(200).json({ user });
});
export const updateName = TryCatch(async (req, res) => {
    const userId = req.user?._id;
    const { name } = req.body;
    const user = await User.findById(userId);
    if (!user) {
        return res.status(404).json({ message: "Please login - User not found" });
    }
    user.name = name;
    await user.save();
    const token = generateToken(user);
    res.status(200).json({ message: "Name updated successfully", user, token });
});
export const getAllUsers = TryCatch(async (req, res) => {
    const users = await User.find();
    res.status(200).json({ users });
});
export const getAUser = TryCatch(async (req, res) => {
    const userId = req.params.id;
    const user = await User.findById(userId);
    if (!user) {
        return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json({ user });
});
export const updateProfilePic = TryCatch(async (req, res) => {
    const userId = req.user?._id;
    const { pic } = req.body;
    const user = await User.findById(userId);
    if (!user) {
        return res.status(404).json({ message: "Please login - User not found" });
    }
    user.pic = pic;
    await user.save();
    const token = generateToken(user);
    res
        .status(200)
        .json({ message: "Profile pic updated successfully", user, token });
});
//# sourceMappingURL=user.js.map