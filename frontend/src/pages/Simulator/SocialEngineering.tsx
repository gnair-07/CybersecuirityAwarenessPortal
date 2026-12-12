import { useEffect, useState } from 'react';

interface Scenario {
  id: number;
  question: string;
  options: string[];
  correct: number;
  explanation: string;
}

const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function SocialEngineering() {

  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [index, setIndex] = useState(0);
  const [selected, setSelected] =
    useState<number | null>(null);

  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  // Retrieve scenarios from backend

  useEffect(() => {

    fetch(`${API_URL}/simulator/scenarios`)
      .then(response => {
        if (!response.ok) {
          throw new Error('API request failed');
        }

        return response.json();
      })
      .then(data => {
        setScenarios(data);
        setLoading(false);
      })
      .catch(() => {
        setError('Unable to connect to backend.');
        setLoading(false);
      });

  }, []);

  if (loading) {
    return <p>Loading scenarios...</p>;
  }

  if (error) {
    return <p className="text-red-600">{error}</p>;
  }

  if (scenarios.length === 0) {
    return <p>No scenarios available.</p>;
  }

  const scenario = scenarios[index];

  function checkAnswer(answer: number) {

    if (selected !== null) return;

    setSelected(answer);

    if (answer === scenario.correct) {
      setScore(previous => previous + 1);
    }
  }

  function nextScenario() {

    if (index === scenarios.length - 1) {
      setFinished(true);
    } else {
      setIndex(index + 1);
      setSelected(null);
    }
  }

  function restart() {
    setIndex(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
  }

  return (
    <div className="rounded-xl border bg-white p-6 shadow">

      <h2 className="text-2xl font-bold">
        Social Engineering Simulator
      </h2>

      {finished ? (

        <div className="my-5">

          <h3 className="text-xl font-bold">
            Challenge Completed!
          </h3>

          <p className="my-4">
            Your Score: {score} / {scenarios.length}
          </p>

          <p className="my-3">
            Percentage:
            {' '}
            {Math.round(score / scenarios.length * 100)}%
          </p>

          <button
            onClick={restart}
            className="rounded bg-blue-600 p-3 text-white"
          >
            Try Again
          </button>

        </div>

      ) : (

        <div>

          <p className="my-3 text-gray-500">
            Scenario {index + 1} of {scenarios.length}
          </p>

          <p className="my-4">
            Score: {score}
          </p>

          <h3 className="mb-4 font-bold">
            {scenario.question}
          </h3>

          {scenario.options.map((option, i) => (

            <button
              key={i}
              disabled={selected !== null}
              onClick={() => checkAnswer(i)}
              className={`mb-3 block w-full rounded border p-3 text-left ${
                selected !== null && i === scenario.correct
                  ? 'bg-green-100'
                  : selected === i
                  ? 'bg-red-100'
                  : 'hover:bg-gray-100'
              }`}
            >
              {option}
            </button>

          ))}

          {selected !== null && (

            <div className="my-4 rounded-lg bg-gray-100 p-4">

              <h3 className="font-bold">
                {selected === scenario.correct
                  ? 'Correct!'
                  : 'Incorrect!'}
              </h3>

              <p className="my-2">
                {scenario.explanation}
              </p>

              <button
                onClick={nextScenario}
                className="rounded bg-blue-600 p-3 text-white"
              >
                {index === scenarios.length - 1
                  ? 'View Results'
                  : 'Next Scenario'}
              </button>

            </div>

          )}

        </div>

      )}

    </div>
  );
}