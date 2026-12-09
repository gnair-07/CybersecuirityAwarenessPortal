import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Flag,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { ApiRequestError, getErrorMessage } from '../api/client';
import { startQuiz, submitQuiz } from '../api/quizzes';
import { TEMP_USER_ID } from '../config';
import { useCountdown } from '../hooks/useCountdown';
import { clearSavedAnswers, loadSavedAnswers, saveAnswers } from '../lib/storage';
import type { QuizSession } from '../types/quiz';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { CountdownTimer } from '../components/CountdownTimer';
import { ErrorState } from '../components/ErrorState';
import { Modal } from '../components/Modal';
import { ProgressBar } from '../components/ProgressBar';
import { QuestionCard } from '../components/QuestionCard';
import { QuestionNavigator } from '../components/QuestionNavigator';
import { FullPageLoader } from '../components/Spinner';

export function QuizPage() {
  const { quizId } = useParams<{ quizId: string }>();
  const navigate = useNavigate();

  const [session, setSession] = useState<QuizSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [autoSubmitting, setAutoSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showExitModal, setShowExitModal] = useState(false);

  const submittedRef = useRef(false);
  const answersRef = useRef(answers);
  answersRef.current = answers;

  useEffect(() => {
    if (!quizId) {
      setLoadError('No quiz was specified.');
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    let active = true;

    setLoading(true);
    setLoadError(null);
    setSession(null);
    setAnswers({});
    setCurrentIndex(0);
    setSubmitError(null);
    submittedRef.current = false;

    startQuiz(quizId, TEMP_USER_ID, controller.signal)
      .then((data) => {
        if (!active) return;
        const saved = loadSavedAnswers(data.attemptId);
        setSession(data);
        setAnswers({ ...data.answers, ...saved });
        setLoading(false);
      })
      .catch((error: unknown) => {
        if (!active) return;
        if (error instanceof DOMException && error.name === 'AbortError') return;
        setLoadError(getErrorMessage(error));
        setLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [quizId, reloadKey]);

  useEffect(() => {
    if (!session) return;
    saveAnswers(session.attemptId, answers);
  }, [session, answers]);

  useEffect(() => {
    if (!session) return;

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [session]);

  const { remainingSeconds, expired } = useCountdown(
    session?.expiresAt ?? null,
    session?.serverTime ?? null,
  );

  const handleSubmit = useCallback(
    async (auto: boolean) => {
      const activeSession = session;
      if (!activeSession || submittedRef.current) return;

      submittedRef.current = true;
      setSubmitting(true);
      setSubmitError(null);
      if (auto) setAutoSubmitting(true);

      try {
        const result = await submitQuiz(activeSession.quiz.id, {
          userId: TEMP_USER_ID,
          attemptId: activeSession.attemptId,
          answers: answersRef.current,
        });

        clearSavedAnswers(activeSession.attemptId);
        navigate(`/results/${activeSession.attemptId}`, {
          replace: true,
          state: { result, autoSubmitted: auto },
        });
      } catch (error) {
        if (
          error instanceof ApiRequestError &&
          error.code === 'ATTEMPT_ALREADY_SUBMITTED'
        ) {
          clearSavedAnswers(activeSession.attemptId);
          navigate(`/results/${activeSession.attemptId}`, { replace: true });
          return;
        }

        setSubmitError(getErrorMessage(error));
        setSubmitting(false);
        setAutoSubmitting(false);
        submittedRef.current = false;
      }
    },
    [navigate, session],
  );

  useEffect(() => {
    if (!session || !expired || submittedRef.current) return;
    setShowSubmitModal(false);
    void handleSubmit(true);
  }, [expired, handleSubmit, session]);

  if (loading && !session) {
    return <FullPageLoader label="Preparing your attempt" />;
  }

  if (loadError || !session) {
    return (
      <ErrorState
        title="Quiz could not be started"
        message={loadError ?? 'The quiz session was not returned by the API.'}
        onRetry={() => setReloadKey((value) => value + 1)}
      />
    );
  }

  const currentQuestion = session.questions[currentIndex];
  const totalQuestions = session.questions.length;
  const answeredCount = session.questions.filter(
    (question) => answers[question.id],
  ).length;
  const unansweredCount = totalQuestions - answeredCount;
  const isLastQuestion = currentIndex >= totalQuestions - 1;
  const selectedOptionId = answers[currentQuestion.id];

  const selectAnswer = (optionId: string) => {
    if (submitting || expired) return;
    setAnswers((previous) => ({
      ...previous,
      [currentQuestion.id]: optionId,
    }));
  };

  const clearAnswer = () => {
    if (submitting || expired) return;
    setAnswers((previous) => {
      const next = { ...previous };
      delete next[currentQuestion.id];
      return next;
    });
  };

  const leaveQuiz = () => {
    setShowExitModal(false);
    navigate(`/modules/${session.quiz.moduleId}`);
  };

  return (
    <div className="space-y-5">
      <Card className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <button
              type="button"
              onClick={() => setShowExitModal(true)}
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400 transition hover:text-white"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              Exit quiz
            </button>
            <h1 className="mt-2 truncate text-lg font-semibold text-white sm:text-xl">
              {session.quiz.title}
            </h1>
            <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span>{session.quiz.moduleTitle}</span>
              <span className="text-slate-600">·</span>
              <span>
                {answeredCount} of {totalQuestions} answered
              </span>
              <Badge variant="slate" className="ml-1">
                <ShieldCheck className="size-3" aria-hidden="true" />
                Server graded
              </Badge>
            </p>
          </div>

          <div className="flex items-center gap-2">
            <CountdownTimer
              remainingSeconds={remainingSeconds}
              totalSeconds={session.quiz.timeLimitSeconds}
            />
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setShowSubmitModal(true)}
              disabled={submitting}
              leftIcon={<Flag className="size-3.5" />}
              className="hidden sm:inline-flex"
            >
              Submit
            </Button>
          </div>
        </div>

        <ProgressBar
          value={totalQuestions > 0 ? (answeredCount / totalQuestions) * 100 : 0}
          accent="cyan"
          height="h-1.5"
          className="mt-4"
        />

        {expired && (
          <div className="mt-3 flex items-start gap-2 rounded-lg border border-rose-400/25 bg-rose-500/[0.07] px-3 py-2 text-xs text-rose-200">
            <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            Time has expired. The assessment is being submitted with your current
            answers.
          </div>
        )}

        {submitError && !autoSubmitting && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-rose-400/25 bg-rose-500/[0.07] px-3 py-2.5 text-xs text-rose-200">
            <span className="flex items-start gap-2">
              <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
              {submitError}
            </span>
            <Button
              variant="danger"
              size="sm"
              onClick={() => void handleSubmit(expired)}
              loading={submitting}
            >
              Retry submission
            </Button>
          </div>
        )}
      </Card>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
        <div>
          <QuestionCard
            key={currentQuestion.id}
            question={currentQuestion}
            index={currentIndex}
            total={totalQuestions}
            selectedOptionId={selectedOptionId}
            onSelect={selectAnswer}
            disabled={submitting || expired}
          />

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <Button
              variant="secondary"
              onClick={() => setCurrentIndex((index) => Math.max(0, index - 1))}
              disabled={currentIndex === 0 || submitting}
              leftIcon={<ChevronLeft className="size-4" />}
            >
              Previous
            </Button>

            {selectedOptionId ? (
              <button
                type="button"
                onClick={clearAnswer}
                disabled={submitting || expired}
                className="text-xs font-medium text-slate-500 transition hover:text-slate-300 disabled:opacity-50"
              >
                Clear answer
              </button>
            ) : (
              <span className="text-xs text-slate-600">Select an option to continue</span>
            )}

            {isLastQuestion ? (
              <Button
                onClick={() => setShowSubmitModal(true)}
                disabled={submitting}
                rightIcon={<Flag className="size-4" />}
              >
                Review &amp; submit
              </Button>
            ) : (
              <Button
                onClick={() =>
                  setCurrentIndex((index) =>
                    Math.min(totalQuestions - 1, index + 1),
                  )
                }
                disabled={submitting}
                rightIcon={<ChevronRight className="size-4" />}
              >
                Next
              </Button>
            )}
          </div>
        </div>

        <Card className="p-5 lg:sticky lg:top-24">
          <QuestionNavigator
            questionIds={session.questions.map((question) => question.id)}
            currentIndex={currentIndex}
            answers={answers}
            onNavigate={setCurrentIndex}
          />

          <div className="mt-5 grid grid-cols-2 gap-2 border-t border-white/8 pt-4 text-center">
            <div className="rounded-lg bg-white/[0.03] px-2 py-2.5">
              <p className="text-lg font-semibold text-emerald-300">{answeredCount}</p>
              <p className="text-[10px] uppercase tracking-wider text-slate-500">
                Answered
              </p>
            </div>
            <div className="rounded-lg bg-white/[0.03] px-2 py-2.5">
              <p className="text-lg font-semibold text-slate-300">{unansweredCount}</p>
              <p className="text-[10px] uppercase tracking-wider text-slate-500">
                Remaining
              </p>
            </div>
          </div>

          <Button
            fullWidth
            className="mt-4"
            onClick={() => setShowSubmitModal(true)}
            disabled={submitting}
            leftIcon={<Flag className="size-4" />}
          >
            Review &amp; submit
          </Button>

          <p className="mt-3 text-center text-[10px] leading-relaxed text-slate-500">
            Submitting early is allowed. Unanswered questions are marked incorrect.
            The quiz auto-submits when the timer reaches zero.
          </p>
        </Card>
      </div>

      <Modal
        open={showSubmitModal}
        onClose={() => {
          if (!submitting) setShowSubmitModal(false);
        }}
        title="Submit this assessment?"
        description="Your answers will be graded on the server. You cannot change them after submission."
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setShowSubmitModal(false)}
              disabled={submitting}
            >
              Keep working
            </Button>
            <Button
              onClick={() => void handleSubmit(false)}
              loading={submitting}
              leftIcon={<Flag className="size-4" />}
            >
              Submit assessment
            </Button>
          </>
        }
      >
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-xl border border-white/8 bg-white/[0.03] p-3 text-center">
            <p className="text-xl font-semibold text-white">{totalQuestions}</p>
            <p className="mt-0.5 text-[10px] uppercase tracking-wider text-slate-500">
              Questions
            </p>
          </div>
          <div className="rounded-xl border border-emerald-400/15 bg-emerald-500/[0.05] p-3 text-center">
            <p className="text-xl font-semibold text-emerald-300">{answeredCount}</p>
            <p className="mt-0.5 text-[10px] uppercase tracking-wider text-emerald-300/70">
              Answered
            </p>
          </div>
          <div className="rounded-xl border border-amber-400/15 bg-amber-500/[0.05] p-3 text-center">
            <p className="text-xl font-semibold text-amber-300">{unansweredCount}</p>
            <p className="mt-0.5 text-[10px] uppercase tracking-wider text-amber-300/70">
              Unanswered
            </p>
          </div>
        </div>

        {unansweredCount > 0 && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-400/20 bg-amber-500/[0.06] p-3 text-xs text-amber-100">
            <AlertTriangle className="mt-0.5 size-3.5 shrink-0 text-amber-300" aria-hidden="true" />
            {unansweredCount} question{unansweredCount === 1 ? '' : 's'} still have no
            answer and will be scored as incorrect.
          </div>
        )}

        {submitError && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-rose-400/20 bg-rose-500/[0.06] p-3 text-xs text-rose-200">
            <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            {submitError}
          </div>
        )}
      </Modal>

      <Modal
        open={showExitModal}
        onClose={() => setShowExitModal(false)}
        title="Leave this attempt?"
        description="Your selected answers are saved in this browser. The attempt remains active until the time limit, and you can resume it from the module page."
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowExitModal(false)}>
              Stay in quiz
            </Button>
            <Button
              variant="danger"
              onClick={leaveQuiz}
              leftIcon={<ArrowLeft className="size-4" />}
            >
              Leave quiz
            </Button>
          </>
        }
      >
        <div className="rounded-xl border border-white/8 bg-white/[0.03] p-3 text-xs text-slate-400">
          <p>
            Time remaining:{' '}
            <span className="font-mono font-semibold text-slate-200">
              {Math.floor(remainingSeconds / 60)}:
              {(remainingSeconds % 60).toString().padStart(2, '0')}
            </span>
          </p>
          <p className="mt-1">
            Answered: {answeredCount} of {totalQuestions}
          </p>
        </div>
      </Modal>

      {autoSubmitting && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm"
          role="alert"
          aria-live="assertive"
        >
          <Card className="w-full max-w-sm p-8 text-center">
            <Loader2 className="mx-auto size-9 animate-spin text-cyan-300" />
            <h2 className="mt-4 text-lg font-semibold text-white">Time is up</h2>
            <p className="mt-1.5 text-sm text-slate-400">
              Submitting your answers for server-side grading...
            </p>
          </Card>
        </div>
      )}
    </div>
  );
}
