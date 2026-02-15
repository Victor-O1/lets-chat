import axios from "axios";
import TryCatch from "../config/TryCatch.js";
import { Chat } from "../models/chat.js";
import { Messages } from "../models/messages.js";
export const createNewChat = TryCatch(async (req, res) => {
    const userId = req.user?._id;
    const { otherUserId } = req.body;
    if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
    }
    if (!otherUserId) {
        return res.status(400).json({ message: "Please provide otherUserId" });
    }
    const existingChat = await Chat.findOne({
        users: { $all: [userId, otherUserId], $size: 2 },
    });
    if (existingChat) {
        return res
            .status(200)
            .json({ message: "Chat already exists", chatId: existingChat._id });
    }
    const newChat = await Chat.create({
        users: [userId, otherUserId],
    });
    res.status(201).json({
        message: "New chat created successfully",
        chatId: newChat._id,
    });
});
export const getAllChats = TryCatch(async (req, res) => {
    const userId = req.user?._id;
    if (!userId) {
        return res.status(400).json({ message: "Unauthorized- UserId not found" });
    }
    const chats = await Chat.find({ users: userId }).sort({ updatedAt: -1 });
    const chatWithUserData = await Promise.all(chats.map(async (chat) => {
        const otherUserId = chat.users.find((id) => id !== userId);
        const unseenCount = await Messages.countDocuments({
            chatId: chat._id,
            sender: { $ne: userId },
            seen: false,
        });
        try {
            const { data } = await axios.get(`${process.env.USER_SERVICE}/api/v1/user/${otherUserId}`);
            return {
                user: data,
                chat: {
                    ...chat.toObject(),
                    latestMessage: chat.latest_message || null,
                    unseenCount,
                },
            };
        }
        catch (e) {
            console.log("Error fetching user data for chat:", e);
            return {
                user: { _id: otherUserId, name: "Unknown User", email: "", pic: "" },
                chat: {
                    ...chat.toObject(),
                    latestMessage: chat.latest_message || null,
                    unseenCount,
                },
            };
        }
    }));
    res.status(200).json({ chats: chatWithUserData });
});
export const sendMessage = TryCatch(async (req, res) => {
    const senderId = req.user?._id;
    const { chatId, text } = req.body;
    const imageFile = req.file;
    if (!senderId) {
        return res.status(401).json({ message: "Unauthorized" });
    }
    if (!chatId) {
        return res.status(400).json({ message: "Please provide chatId" });
    }
    if (!text && !imageFile) {
        return res.status(400).json({ message: "Please provide text or image" });
    }
    const chat = await Chat.findById(chatId);
    if (!chat) {
        return res.status(404).json({ message: "Chat not found" });
    }
    const isUserInChat = chat.users.some((userId) => userId.toString() === senderId.toString());
    if (!isUserInChat) {
        return res.status(401).json({
            message: "Unauthorized. You are not a participant of this chat",
        });
    }
    const otherUserId = chat.users.find((id) => id.toString() !== senderId.toString());
    if (!otherUserId) {
        return res
            .status(400)
            .json({ message: "Cannot find the other user in this chat" });
    }
    //socket set up
    const messageData = {
        chatId: chatId,
        sender: senderId,
        seen: false,
        seenAt: undefined,
    };
    if (imageFile) {
        messageData.image = {
            url: imageFile.path,
            public_id: imageFile.filename,
        };
        messageData.messageType = "image";
        messageData.text = text || "";
    }
    else {
        messageData.text = text;
        messageData.messageType = "text";
    }
    const newMessage = await Messages.create(messageData);
    const latest_message_text = imageFile ? "📷 Image" : text;
    await Chat.findByIdAndUpdate(chatId, {
        latest_message: {
            text: latest_message_text,
            sender: senderId,
        },
        updatedAt: new Date(),
    }, { new: true });
    //emit to socket
    res.status(201).json({ message: newMessage, senderId, otherUserId });
});
export const getMessagesByChat = TryCatch(async (req, res) => {
    const userId = req.user?._id;
    const { chatId } = req.params;
    if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
    }
    if (!chatId) {
        return res.status(400).json({ message: "Please provide chatId" });
    }
    const chat = await Chat.findById(chatId);
    if (!chat) {
        return res.status(404).json({ message: "Chat with the id not found" });
    }
    const isUserInChat = chat.users.some((id) => id.toString() === userId.toString());
    if (!isUserInChat) {
        return res.status(401).json({
            message: "Unauthorized. You are not a participant of this chat",
        });
    }
    const messagesToMarkSeen = await Messages.find({
        chatId: chatId,
        sender: { $ne: userId },
        seen: false,
    });
    await Messages.updateMany({
        chatId: chatId,
        sender: { $ne: userId },
        seen: false,
    }, { seen: true, seenAt: new Date() });
    const messages = await Messages.find({ chatId: chatId }).sort({
        createdAt: 1,
    });
    const otherUserId = chat.users.find((id) => id.toString() !== userId.toString());
    try {
        const { data } = await axios.get(`${process.env.USER_SERVICE}/api/v1/user/${otherUserId}`);
        if (!otherUserId) {
            return res.status(403).json({ message: "No other user found" });
        }
        //socket emit to other user that messages have been seen
        res.status(200).json({ messages, user: data });
    }
    catch (e) {
        console.log("Error fetching user data for chat:", e);
        res.json({
            messages,
            user: { _id: otherUserId, name: "Unknown User", email: "", pic: "" },
        });
        return;
    }
});
//# sourceMappingURL=chat.js.map