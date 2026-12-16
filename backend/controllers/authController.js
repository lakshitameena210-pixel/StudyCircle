import { User } from '../models/User.js';
import { AppError } from '../middleware/errorMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { formatStudentProfile } from '../utils/formatters.js';
import { generateToken } from '../utils/generateToken.js';
import { asTrimmedString, isValidEmail } from '../utils/sanitize.js';

export const register = asyncHandler(async (req, res) => {
  const fullName = asTrimmedString(req.body.fullName);
  const email = asTrimmedString(req.body.email).toLowerCase();
  const password = typeof req.body.password === 'string' ? req.body.password : '';
  const college = asTrimmedString(req.body.college);
  const course = asTrimmedString(req.body.course);
  const semester = asTrimmedString(req.body.semester);

  if (fullName.length < 2) {
    throw new AppError('Full name must be at least 2 characters.', 400);
  }
  if (!isValidEmail(email)) {
    throw new AppError('Please provide a valid email address.', 400);
  }
  if (password.length < 6) {
    throw new AppError('Password must be at least 6 characters long.', 400);
  }
  if (college.length < 2) {
    throw new AppError('College or university name is required.', 400);
  }
  if (!course || !semester) {
    throw new AppError('Course and current semester are required.', 400);
  }

  const existing = await User.findOne({ email });
  if (existing) {
    throw new AppError('An account with this email already exists.', 409);
  }

  const user = await User.create({
    fullName,
    email,
    password,
    college,
    course,
    semester,
    bio: `${course} student (${semester}) at ${college}.`,
  });

  const token = generateToken(user._id);

  res.status(201).json({
    success: true,
    token,
    user: formatStudentProfile(user),
  });
});

export const login = asyncHandler(async (req, res) => {
  const email = asTrimmedString(req.body.email).toLowerCase();
  const password = typeof req.body.password === 'string' ? req.body.password : '';

  if (!isValidEmail(email) || !password) {
    throw new AppError('Valid email and password are required.', 400);
  }

  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw new AppError('Invalid email or password.', 401);
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new AppError('Invalid email or password.', 401);
  }

  const token = generateToken(user._id);

  res.status(200).json({
    success: true,
    token,
    user: formatStudentProfile(user),
  });
});

export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    user: formatStudentProfile(req.user),
    favouriteResourceIds: (req.user.favouriteResourceIds || []).map((id) => String(id)),
  });
});


export const updateMe = asyncHandler(async (req, res) => {
  if (req.body.fullName !== undefined) {
    const value = asTrimmedString(req.body.fullName);
    if (value.length < 2) {
      throw new AppError('Full name must be at least 2 characters.', 400);
    }
    req.user.fullName = value;
  }

  if (req.body.college !== undefined) {
    const value = asTrimmedString(req.body.college);
    if (value.length < 2) {
      throw new AppError('College name must be at least 2 characters.', 400);
    }
    req.user.college = value;
  }

  for (const field of ['course', 'semester', 'bio', 'avatarUrl']) {
    if (req.body[field] !== undefined) {
      req.user[field] = asTrimmedString(req.body[field]);
    }
  }

  await req.user.save();

  res.status(200).json({
    success: true,
    user: formatStudentProfile(req.user),
  });
});
export const logout = asyncHandler(async (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Signed out successfully. Please clear your client-side auth token.',
  });
});
