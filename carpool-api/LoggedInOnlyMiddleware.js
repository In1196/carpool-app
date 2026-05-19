export default async (req, res, next) => {
  if (!req.session.currentFamilyName) {
    const error = new Error('Please log in to access this resource');
    error.statusCode = 401;
    return next(error);
  }
  next();
};
