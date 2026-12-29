// Part 2 Task 7: data that the header needs on every page
function pageData(req, res, next) {
  const cart = req.session.cart || [];

  // total quantity in the cart, for the badge
  res.locals.cartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  // reading a flash message also deletes it, so it is shown once
  res.locals.flash = {
    success: req.flash('success'),
    error: req.flash('error'),
  };

  next();
}

module.exports = pageData;
