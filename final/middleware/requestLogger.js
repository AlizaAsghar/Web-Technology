// Part 2 Task 7: print every request once its response has finished
function requestLogger(req, res, next) {
  const start = Date.now();

  res.on('finish', () => {
    const time = Date.now() - start;
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${time}ms`);
  });

  next();
}

module.exports = requestLogger;
