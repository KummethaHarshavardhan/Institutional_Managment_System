
const errorMiddleware = (err, req, res, next) => {

    console.error("Backend Error:", err);

    let statusCode = err.statusCode || 500;
    let message = err.message || "Internal Server Error";

    if (err.code === 11000) {
        statusCode = 409;
        message = "Duplicate record already exists.";
    }

    if (err.name === "ValidationError") {
        statusCode = 400;
        message = err.message;
    }

    if (err.name === "CastError") {
        statusCode = 400;
        message = "Invalid ID provided.";
    }

    res.status(statusCode).json({
        success: false,
        message
    });
};

export default errorMiddleware;
