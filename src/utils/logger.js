const winston = require("winston");

const { combine, timestamp, errors, json, colorize, printf } = winston.format;

const consoleFormat = printf(({ level, message, timestamp: ts, stack }) => {
    return stack
        ? `${ts} [${level}]: ${message}\n${stack}`
        : `${ts} [${level}]: ${message}`;
});

const logger = winston.createLogger({
    level: process.env.LOG_LEVEL || "info",
    format: combine(
        timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
        errors({ stack: true }), // Captures error stack traces instead of dropping them
        json()
    ),
    transports: [
        // Only error-level logs go here
        new winston.transports.File({ filename: "logs/error.log", level: "error" }),
        // All logs at logger's level (`info` and higher: info, warn, error) go here
        new winston.transports.File({ filename: "logs/combined.log" }),
    ],
});

// Log readable output to console outside production
if (process.env.NODE_ENV !== "production") {
    logger.add(
        new winston.transports.Console({
            format: combine(
                colorize(),
                timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
                errors({ stack: true }),
                consoleFormat
            ),
        })
    );
}

module.exports = logger;