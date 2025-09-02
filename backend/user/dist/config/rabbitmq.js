import amqp from "amqplib";
let channel;
export const connectRabbitMQ = async () => {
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
        console.log("✔️ Connected to RabbitMQ");
    }
    catch (error) {
        console.error("Error connecting to RabbitMQ:", error);
        process.exit(1);
    }
};
export const publishToQueue = async (queueName, message) => {
    if (!channel) {
        throw new Error("RabbitMQ channel is not established");
    }
    await channel.assertQueue(queueName, { durable: true });
    channel.sendToQueue(queueName, Buffer.from(JSON.stringify(message)), {
        persistent: true,
    });
};
//# sourceMappingURL=rabbitmq.js.map