class Logger {
  constructor(verbose = false) {
    this._verbose = verbose;
    this._entries = [];
  }

  _log(level, message, data) {
    const entry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      data: data || null,
    };
    this._entries.push(entry);

    const output = `[${level}] ${message}`;
    if (level === "ERROR" || level === "WARN") {
      console.error(output);
    } else if (level === "INFO") {
      console.log(output);
    } else if (level === "DEBUG" && this._verbose) {
      console.log(output);
    }
  }

  info(message, data) {
    this._log("INFO", message, data);
  }
  warn(message, data) {
    this._log("WARN", message, data);
  }
  error(message, data) {
    this._log("ERROR", message, data);
  }
  debug(message, data) {
    this._log("DEBUG", message, data);
  }

  get entries() {
    return [...this._entries];
  }
}

module.exports = { Logger };
