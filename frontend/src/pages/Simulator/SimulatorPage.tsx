import { useState } from 'react';
import PhishingSimulator from './PhishingSimulator';
import PasswordSimulator from './PasswordSimulator';
import SocialEngineering from './SocialEngineering';

export default function SimulatorPage() {

  const [tab, setTab] = useState('phishing');

  return (
    <div className="p-6">

      <h1 className="text-3xl font-bold">
        Threat Simulator
      </h1>

      <p className="mb-6 text-gray-500">
        Practice identifying cybersecurity threats
        in a safe environment.
      </p>

      <div className="mb-6 flex flex-wrap gap-3">

        <button
          className={`rounded-lg p-3 text-white ${
            tab === 'phishing'
              ? 'bg-blue-800'
              : 'bg-blue-600'
          }`}
          onClick={() => setTab('phishing')}
        >
          Phishing Simulator
        </button>

        <button
          className={`rounded-lg p-3 text-white ${
            tab === 'password'
              ? 'bg-blue-800'
              : 'bg-blue-600'
          }`}
          onClick={() => setTab('password')}
        >
          Password Simulator
        </button>

        <button
          className={`rounded-lg p-3 text-white ${
            tab === 'social'
              ? 'bg-blue-800'
              : 'bg-blue-600'
          }`}
          onClick={() => setTab('social')}
        >
          Social Engineering
        </button>

      </div>

      {tab === 'phishing' && <PhishingSimulator />}

      {tab === 'password' && <PasswordSimulator />}

      {tab === 'social' && <SocialEngineering />}

    </div>
  );
}