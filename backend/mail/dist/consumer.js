import amqp from "amqplib";
import dotenv from "dotenv";
dotenv.config();
import nodemailer from "nodemailer";
let channel;
export const startSendOtpConsumer = async () => {
    try {
        const connection = await amqp.connect({
            hostname: process.env.RABBITMQ_HOST,
            port: parseInt(process.env.RABBITMQ_PORT || "5672", 10),
            username: process.env.RABBITMQ_USER,
            password: process.env.RABBITMQ_PASSWORD,
            protocol: "amqp",
            // vhost: process.env.RABBITMQ_VHOST || '/',
        });
        channel = await connection.createChannel();
        const queueName = "send-otp";
        await channel.assertQueue(queueName, { durable: true });
        console.log("✔️ Mail service consumer started listening to otp emails from RabbitMQ");
        channel.consume(queueName, async (msg) => {
            try {
                if (msg) {
                    const { to, subject, body } = JSON.parse(msg.content.toString());
                    const transporter = nodemailer.createTransport({
                        host: "smtp.gmail.com",
                        port: 465,
                        secure: true,
                        auth: {
                            user: process.env.MAIL_USER,
                            pass: process.env.MAIL_PASSWORD,
                        },
                    });
                    await transporter.sendMail({
                        from: process.env.MAIL_USER,
                        to,
                        subject,
                        text: body,
                    });
                    console.log(`📧 OTP email sent to ${to}`);
                    channel.ack(msg);
                }
            }
            catch (error) {
                console.error("Failed to send OTP email: ", error);
                // channel.nack(msg, false, false); // Discard the message on error
            }
        });
    }
    catch (error) {
        console.error("Error connecting to RabbitMQ consumer:", error);
        process.exit(1);
    }
};
//# sourceMappingURL=consumer.js.map