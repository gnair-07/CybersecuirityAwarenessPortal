import { useEffect, useState } from 'react';

interface Email {
  id: number;
  sender: string;
  subject: string;
  message: string;
  link: string;
  phishing: boolean;
  flags: string[];
  reason: string;
}

const warningSigns = [
  { value: 'domain', label: 'Suspicious sender domain' },
  { value: 'urgency', label: 'Urgent message' },
  { value: 'link', label: 'Suspicious link' }
];

const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function PhishingSimulator() {

  const [emails, setEmails] = useState<Email[]>([]);
  const [index, setIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedFlags, setSelectedFlags] =
    useState<string[]>([]);

  const [answer, setAnswer] =
    useState<boolean | null>(null);

  // Retrieve emails from backend

  useEffect(() => {

    fetch(`${API_URL}/simulator/phishing`)
      .then(response => {
        if (!response.ok) {
          throw new Error('API request failed');
        }

        return response.json();
      })
      .then(data => {
        setEmails(data);
        setLoading(false);
      })
      .catch(() => {
        setError('Unable to connect to backend.');
        setLoading(false);
      });

  }, []);

  if (loading) {
    return <p>Loading phishing emails...</p>;
  }

  if (error) {
    return <p className="text-red-600">{error}</p>;
  }

  if (emails.length === 0) {
    return <p>No emails available.</p>;
  }

  const email = emails[index];

  function toggleFlag(flag: string) {

    setSelectedFlags(previous =>
      previous.includes(flag)
        ? previous.filter(item => item !== flag)
        : [...previous, flag]
    );

  }

  function nextEmail() {

    setIndex((index + 1) % emails.length);
    setSelectedFlags([]);
    setAnswer(null);

  }

  const correctFlags = selectedFlags.filter(
    flag => email.flags.includes(flag)
  ).length;

  const incorrectFlags = selectedFlags.filter(
    flag => !email.flags.includes(flag)
  ).length;

  return (
    <div className="rounded-xl border bg-white p-6 shadow">

      <h2 className="text-2xl font-bold">
        Phishing Email Simulator
      </h2>

      <p className="my-2 text-gray-500">
        Email {index + 1} of {emails.length}
      </p>

      <div className="my-4 rounded-lg border p-4">

        <p><b>From:</b> {email.sender}</p>

        <p><b>Subject:</b> {email.subject}</p>

        <hr className="my-3" />

        <p>{email.message}</p>

        <p className="mt-3 text-blue-600">
          {email.link}
        </p>

      </div>

      <h3 className="mb-3 font-bold">
        Identify the warning signs:
      </h3>

      {warningSigns.map(sign => (

        <label key={sign.value} className="mb-3 block">

          <input
            type="checkbox"
            checked={selectedFlags.includes(sign.value)}
            disabled={answer !== null}
            onChange={() => toggleFlag(sign.value)}
            className="mr-2"
          />

          {sign.label}

        </label>

      ))}

      <div className="my-4 flex gap-3">

        <button
          disabled={answer !== null}
          onClick={() => setAnswer(false)}
          className="rounded bg-green-600 p-3 text-white disabled:opacity-50"
        >
          Safe Email
        </button>

        <button
          disabled={answer !== null}
          onClick={() => setAnswer(true)}
          className="rounded bg-red-600 p-3 text-white disabled:opacity-50"
        >
          Phishing Email
        </button>

      </div>

      {answer !== null && (

        <div className="rounded-lg bg-gray-100 p-4">

          <h3 className="text-xl font-bold">

            {answer === email.phishing
              ? 'Correct Classification!'
              : 'Incorrect Classification!'}

          </h3>

          <p className="my-3">{email.reason}</p>

          <p>
            Correct warning signs identified:
            {' '}{correctFlags}/{email.flags.length}
          </p>

          <p>
            Incorrect selections: {incorrectFlags}
          </p>

          <p className="my-2">
            Actual warning signs:
            {' '}
            {warningSigns
              .filter(sign => email.flags.includes(sign.value))
              .map(sign => sign.label)
              .join(', ') || 'None'}
          </p>

          <button
            onClick={nextEmail}
            className="mt-4 rounded bg-blue-600 p-3 text-white"
          >
            Next Email
          </button>

        </div>

      )}

    </div>
  );
}