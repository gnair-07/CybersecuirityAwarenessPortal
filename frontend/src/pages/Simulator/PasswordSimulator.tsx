import { useState } from 'react';

export default function PasswordSimulator() {

  const [password, setPassword] = useState('');

  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSymbol = /[^A-Za-z0-9]/.test(password);

  let poolSize = 0;

  if (hasUpper) poolSize += 26;
  if (hasLower) poolSize += 26;
  if (hasNumber) poolSize += 10;
  if (hasSymbol) poolSize += 32;

  const entropy = poolSize > 0
    ? password.length * Math.log2(poolSize)
    : 0;

  let strength = 'Weak';
  let color = 'bg-red-500';

  if (entropy >= 80 && password.length >= 12) {
    strength = 'Strong';
    color = 'bg-green-500';
  } else if (entropy >= 45) {
    strength = 'Moderate';
    color = 'bg-yellow-500';
  }

  return (
    <div className="rounded-xl border bg-white p-6 shadow">

      <h2 className="text-2xl font-bold">
        Password Strength Simulator
      </h2>

      <p className="my-3 text-gray-500">
        Enter a sample password to analyze its strength.
        Do not enter your real password.
      </p>

      <input
        type="password"
        placeholder="Enter sample password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="w-full rounded-lg border p-3"
      />

      <h3 className="mt-4 text-xl font-bold">
        Strength: {password ? strength : 'Not entered'}
      </h3>

      <div className="my-3 h-3 rounded-full bg-gray-200">

        <div
          className={`h-3 rounded-full ${color}`}
          style={{
            width: `${Math.min(entropy, 100)}%`
          }}
        />

      </div>

      <p>Password length: {password.length}</p>

      <p>
        Estimated entropy: {entropy.toFixed(2)} bits
      </p>

      <div className="mt-4 space-y-2">

        <p>
          {password.length >= 15 ? '✅' : '❌'}
          {' '}At least 15 characters
        </p>

        <p>
          {hasUpper ? '✅' : '❌'}
          {' '}Uppercase letters
        </p>

        <p>
          {hasLower ? '✅' : '❌'}
          {' '}Lowercase letters
        </p>

        <p>
          {hasNumber ? '✅' : '❌'}
          {' '}Numbers
        </p>

        <p>
          {hasSymbol ? '✅' : '❌'}
          {' '}Special characters
        </p>

      </div>

      <div className="mt-5 rounded-lg bg-blue-50 p-4">

        <h3 className="font-bold">Security Tip</h3>

        <p>
          Use long, unique and randomly generated passwords.
          Avoid predictable words and personal information.
          Strength and entropy are approximate estimates.
        </p>

      </div>

    </div>
  );
}