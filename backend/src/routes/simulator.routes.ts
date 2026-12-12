import { Router } from 'express';

const router = Router();

// Simulated phishing emails
const emails = [
  {
    id: 1,
    sender: 'support@bank-alert.example',
    subject: 'Your account will be blocked!',
    message: 'Verify your account within 30 minutes.',
    link: 'bank-verify.example/login',
    phishing: true,
    flags: ['domain', 'urgency', 'link'],
    reason: 'Suspicious domain, urgent deadline and fake link.'
  },
  {
    id: 2,
    sender: 'library@college.example',
    subject: 'Library opening hours',
    message: 'The college library opens at 9 AM.',
    link: '',
    phishing: false,
    flags: [],
    reason: 'This is a normal informational email in this simulation.'
  },
  {
    id: 3,
    sender: 'reward@prize-alert.example',
    subject: 'Congratulations! You won a prize!',
    message: 'Enter your bank details to claim your reward.',
    link: 'claim-prize.example',
    phishing: true,
    flags: ['domain', 'link'],
    reason: 'Unexpected rewards requesting bank details are suspicious.'
  }
];

// Social engineering scenarios
const scenarios = [
  {
    id: 1,
    question: 'A bank caller asks for your OTP. What should you do?',
    options: [
      'Share the OTP',
      'End the call and contact the bank officially',
      'Send the OTP through WhatsApp'
    ],
    correct: 1,
    explanation: 'Never share your OTP with anyone.'
  },
  {
    id: 2,
    question: 'You find an unknown USB drive. What should you do?',
    options: [
      'Connect it immediately',
      'Copy its files',
      'Report it without connecting it'
    ],
    correct: 2,
    explanation: 'Unknown USB drives may contain malware.'
  },
  {
    id: 3,
    question: 'Someone claiming to be your manager asks for your password.',
    options: [
      'Share the password',
      'Refuse and verify their identity',
      'Send the password through email'
    ],
    correct: 1,
    explanation: 'Passwords should never be shared.'
  },
  {
    id: 4,
    question: 'You receive an unexpected lottery winning message.',
    options: [
      'Pay the processing fee',
      'Share banking details',
      'Ignore and report the message'
    ],
    correct: 2,
    explanation: 'Unexpected lottery messages may be scams.'
  }
];

// Check simulator API status
router.get('/', (_req, res) => {
  res.status(200).json({
    message: 'simulator endpoint ready'
  });
});

// Return phishing emails
router.get('/phishing', (_req, res) => {
  res.status(200).json(emails);
});

// Return social engineering scenarios
router.get('/scenarios', (_req, res) => {
  res.status(200).json(scenarios);
});

export default router;