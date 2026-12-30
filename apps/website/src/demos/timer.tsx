import { Timer } from '@burni-ui/react';
import { useState } from 'react';

const TEA = 180_000;
const SHORT = 5000;

// The length is in milliseconds.
export const Countdown = () => {
  return <Timer label="Tea" countdownFrom={TEA} />;
};

// With nothing to count down from, it counts up.
export const Stopwatch = () => {
  return <Timer label="Lap" />;
};

// onComplete fires once, as the countdown runs out.
export const Complete = () => {
  const [rounds, setRounds] = useState(0);

  const count = () => {
    setRounds(rounds + 1);
  };

  return (
    <>
      <Timer
        label="Round"
        countdownFrom={SHORT}
        onComplete={count}
      />
      <span>{`Rounds finished: ${String(rounds)}`}</span>
    </>
  );
};
