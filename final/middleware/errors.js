// Part 1 Task 3: runs when no route matched the address
function notFound(req, res) {
  res.status(404).render('404', {
    title: 'Page not found',
    message: 'Sorry, the page you are looking for does not exist.',
  });
}

// Part 1 Task 3: four parameters tell Express this handles errors
function errorHandler(err, req, res, next) {
  // the details are only printed on the server
  console.error(err);

  // the page has already started, so let Express close it
  if (res.headersSent) {
    return next(err);
  }

  res.status(500).render('500');
}

module.exports = { notFound, errorHandler };
