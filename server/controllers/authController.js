import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import User from '../models/User.js';

const makeToken = (user) =>
  jwt.sign({ id: user._id.toString(), username: user.username }, config.jwtSecret, { expiresIn: '7d' });

export async function register(req, res, next) {
  try {
    const username = (req.body.username || '').trim();
    const password = req.body.password || '';

    if (username.length < 3 || username.length > 30) {
      return res.status(400).json({ message: 'Username must be 3 to 30 characters' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ username, usernameLower: username.toLowerCase(), passwordHash });
    res.status(201).json({ token: makeToken(user), user: { username: user.username } });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: 'Username already taken' });
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const username = (req.body.username || '').trim().toLowerCase();
    const password = req.body.password || '';

    const user = username && (await User.findOne({ usernameLower: username }));
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ message: 'Wrong username or password' });
    }
    res.json({ token: makeToken(user), user: { username: user.username } });
  } catch (err) {
    next(err);
  }
}
