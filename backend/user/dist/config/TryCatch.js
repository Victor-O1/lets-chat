const TryCatch = (handler) => {
    return async (req, res, next) => {
        try {
            await handler(req, res, next);
        }
        catch (error) {
            console.error("Error occurred:", error);
            res.status(500).json({ message: error.message });
            //   next(error);
        }
    };
};
export default TryCatch;
//# sourceMappingURL=TryCatch.js.map