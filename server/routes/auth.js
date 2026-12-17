import crypto from 'node:crypto';
import express from 'express';
import {
  hashPassword,
  requireAuth,
  signToken,
  verifyPasscodeConstantTime,
  verifyPassword,
} from '../auth.js';
import {
  findUserByEmail,
  findUserById,
  getMeta,
  insertUser,
  setAdminPasscodeHash,
} from '../store.js';
import { toPublicUser } from '../helpers.js';

function createAdminSessionPayload() {
  const user = {
    id: 'admin-ops',
    name: 'Operations Admin',
    email: 'ops@rentease.in',
    phone: '',
    city: 'Chennai',
    role: 'admin',
    createdAt: new Date().toISOString(),
  };
  const token = signToken({
    sub: user.id,
    email: user.email,
    name: user.name,
    role: 'admin',
  });
  return { token, user };
}

export function createAuthRouter() {
  const router = express.Router();

  router.post('/register', async (req, res, next) => {
    try {
      const { name, email, phone, city, password } = req.body ?? {};
      if (
        typeof name !== 'string' ||
        typeof email !== 'string' ||
        typeof password !== 'string' ||
        name.trim().length < 2 ||
        !email.includes('@') ||
        password.length < 6
      ) {
        res.status(400).json({ error: 'Provide a valid name, email address, and password (min 6 characters).' });
        return;
      }

      const normalizedEmail = email.trim().toLowerCase();
      if (await findUserByEmail(normalizedEmail)) {
        res.status(409).json({ error: 'An account with this email already exists. Please sign in.' });
        return;
      }

      const newUser = {
        id: `usr-${crypto.randomUUID().slice(0, 8)}`,
        name: name.trim().slice(0, 80),
        email: normalizedEmail,
        phone: typeof phone === 'string' ? phone.trim().slice(0, 20) : '',
        city: typeof city === 'string' && city.trim() ? city.trim() : 'Chennai',
        role: 'customer',
        status: 'Active',
        passwordHash: hashPassword(password),
        createdAt: new Date().toISOString(),
      };

      await insertUser(newUser);
      const token = signToken({
        sub: newUser.id,
        email: newUser.email,
        name: newUser.name,
        role: 'customer',
      });

      res.status(201).json({ token, user: toPublicUser(newUser) });
    } catch (err) {
      next(err);
    }
  });

  router.post('/login', async (req, res, next) => {
    try {
      const { email, password } = req.body ?? {};
      if (typeof email !== 'string' || typeof password !== 'string') {
        res.status(400).json({ error: 'Email and password are required.' });
        return;
      }

      const user = await findUserByEmail(email.trim().toLowerCase());
      if (!user || !user.passwordHash || !verifyPassword(password, user.passwordHash)) {
        res.status(401).json({ error: 'Invalid email or password.' });
        return;
      }
      if (user.status === 'Suspended') {
        res.status(403).json({ error: 'This account has been suspended. Contact RentEase support.' });
        return;
      }

      const token = signToken({
        sub: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      });
      res.json({ token, user: toPublicUser(user) });
    } catch (err) {
      next(err);
    }
  });

  router.get('/me', requireAuth, async (req, res, next) => {
    try {
      if (!req.auth) {
        res.status(401).json({ error: 'Not authenticated' });
        return;
      }
      if (req.auth.role === 'admin') {
        res.json({
          user: {
            id: req.auth.sub,
            name: req.auth.name,
            email: req.auth.email,
            phone: '',
            city: 'Chennai',
            role: 'admin',
            createdAt: new Date().toISOString(),
          },
        });
        return;
      }

      const user = await findUserById(req.auth.sub);
      if (!user) {
        res.status(404).json({ error: 'User not found' });
        return;
      }
      res.json({ user: toPublicUser(user) });
    } catch (err) {
      next(err);
    }
  });

  router.get('/admin-status', async (_req, res, next) => {
    try {
      const meta = await getMeta();
      const envConfigured = Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0);
      const claimed = Boolean(meta.adminPasscodeHash);
      res.json({
        envConfigured,
        claimed,
        requiresSetup: !envConfigured && !claimed,
      });
    } catch (err) {
      next(err);
    }
  });

  router.post('/admin-claim', async (req, res, next) => {
    try {
      if (process.env.ADMIN_PASSCODE?.trim()) {
        res.status(403).json({ error: 'Admin passcode is already managed by server configuration.' });
        return;
      }
      const meta = await getMeta();
      if (meta.adminPasscodeHash) {
        res.status(409).json({ error: 'Admin access has already been claimed. Sign in with your passcode.' });
        return;
      }

      const { passcode } = req.body ?? {};
      if (typeof passcode !== 'string' || passcode.trim().length < 6) {
        res.status(400).json({ error: 'Choose an admin passcode of at least 6 characters.' });
        return;
      }

      await setAdminPasscodeHash(hashPassword(passcode.trim()));
      res.status(201).json(createAdminSessionPayload());
    } catch (err) {
      next(err);
    }
  });

  router.post('/admin-login', async (req, res, next) => {
    try {
      const { passcode } = req.body ?? {};
      if (typeof passcode !== 'string' || !passcode.trim()) {
        res.status(400).json({ error: 'Admin passcode is required.' });
        return;
      }

      const envPass = process.env.ADMIN_PASSCODE?.trim();
      const meta = await getMeta();
      let valid = false;

      if (envPass) {
        valid = verifyPasscodeConstantTime(passcode.trim(), envPass);
      } else if (meta.adminPasscodeHash) {
        valid = verifyPassword(passcode.trim(), meta.adminPasscodeHash);
      } else {
        res.status(409).json({ error: 'Admin passcode has not been set yet. Complete first-run setup.' });
        return;
      }

      if (!valid) {
        res.status(401).json({ error: 'Invalid admin passcode.' });
        return;
      }

      res.json(createAdminSessionPayload());
    } catch (err) {
      next(err);
    }
  });

  return router;
}
