function writeLog(level, event, details = {}) {
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    event,
    ...details
  };

  const output = JSON.stringify(entry);

  if (level === "error") {
    console.error(output);
    return;
  }

  console.log(output);
}

export const logger = {
  info(event, details) {
    writeLog("info", event, details);
  },
  warn(event, details) {
    writeLog("warn", event, details);
  },
  error(event, details) {
    writeLog("error", event, details);
  }
};
