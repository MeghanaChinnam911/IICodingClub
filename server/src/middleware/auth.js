import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export function signToken(user) {
  return jwt.sign(
    {
      id: user._id.toString(),
      email: user.email,
      role: user.role,
      batch: user.batch,
      section: user.section,
    },
    process.env.JWT_SECRET || 'vignan_coding_club_dsa_super_secret_2026',
    { expiresIn: '7d' }
  );
}

export async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
    if (!token) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    const payload = jwt.verify(
      token,
      process.env.JWT_SECRET || 'vignan_coding_club_dsa_super_secret_2026'
    );
    const user = await User.findById(payload.id).select('-passwordHash');
    if (!user) {
      return res.status(401).json({ error: 'User account not found' });
    }
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

export function requireCoordinator(req, res, next) {
  if (!req.user || req.user.role !== 'coordinator') {
    return res.status(403).json({ error: 'Coordinator / Admin access required' });
  }
  next();
}

