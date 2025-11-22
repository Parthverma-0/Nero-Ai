import express from "express";
import Thread from "../models/thread.js";
const router = express.Router();
import geminiResponse from "../utils/Gemini.js";

//test
router.post("/test", async (req, res) => {
    try {
        const thread = new Thread({
            threadId: "xyz",
            title: "test1"
        });
        const response = await thread.save();
        res.send(response);
    } catch (err) {
        console.log(err);
        res.status(500).json({ error: "failed to load in db" });
    };
});

//Get all Threads
router.get("/thread", async (req, res) => {
    try {
        const threads = await Thread.find({}).sort({ updatedAt: -1 });
        res.json(threads)
    } catch (err) {
        console.log(err)
        res.status(500).json({ error: "failed to fetch" });
    };
});
router.get("/thread/:threadId", async (req, res) => {
    const { threadId } = req.params;
    try {
        const thread = await Thread.findOne({ threadId });

        if (!thread) {
            res.status(404).json({ error: "the thread is not found" });
        } else
            res.json(thread.messages);
    } catch (err) {
        console.log(err)
        res.status(500).json({ error: "failed to fetch chat" });
    };
});
router.delete("/thread/:threadId", async (req, res) => {
    const { threadId } = req.params;
    try {
        const deletedThread = await Thread.findOneAndDelete({ threadId });
        if (!deletedThread) {
            res.status(404).json({ error: "Thread Could Not be Deleted" });
        }
        res.status(200).json({ success: "Thread deleted succesfully" })
    } catch (err) {
        console.log(err)
        res.status(500).json({ error: "failed to fetch delete request" });
    };
});
router.post("/chat", async (req, res) => {
    const { threadId, message } = req.body;
    if (!threadId || !message) {
        res.status(400).json({ error: "missing required fields" });
    };
    try {
        let thread = await Thread.findOne({ threadId });
        if (!thread) {
            thread = new Thread({
                threadId,
                title: message,
                messages: [{ role: "user", content: message }]
            });
        } else {
            thread.messages.push({ role: "user", content: message });
        }
        const assistantResponse = await geminiResponse(message);
        thread.messages.push({ role: "assistant", content: assistantResponse });
        thread.updatedAt = new Date();
        await thread.save()
        res.json({ reply: assistantResponse });
    } catch (err) {
        console.log(err);
        res.status(500).json({ error: "Something Went Wrong" });
    };
});


export default router;