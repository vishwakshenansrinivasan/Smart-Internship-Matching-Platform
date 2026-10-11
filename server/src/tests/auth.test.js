import test from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { generateToken } from '../controllers/authController.js';

test('Auth System: Token generation and signature', async () => {
  const fakeUserId = '654321098765432109876543';
  const token = generateToken(fakeUserId);

  assert.ok(typeof token === 'string', 'Token should be a string');
  assert.ok(token.length > 20, 'Token length should be reasonable');

  const decoded = jwt.verify(
    token,
    process.env.JWT_SECRET || 'super_secret_jwt_key_smart_internship_matching_2026_dev_key'
  );

  assert.equal(decoded.id, fakeUserId, 'Decoded ID should match original ID');
});

test('Auth System: Password hashing and comparison', async () => {
  const plainPassword = 'securePassword123!';
  const salt = await bcrypt.genSalt(10);
  const hash = await bcrypt.hash(plainPassword, salt);

  assert.notEqual(hash, plainPassword, 'Hash should not be equal to plain text');
  
  const isMatch = await bcrypt.compare(plainPassword, hash);
  assert.equal(isMatch, true, 'Correct password should compare true');

  const isMismatch = await bcrypt.compare('wrongPassword', hash);
  assert.equal(isMismatch, false, 'Wrong password should compare false');
});
