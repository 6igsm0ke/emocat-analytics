export const EMOTION_META = {
  calm: { label: 'Calm' },
  neutral: { label: 'Neutral' },
  anxious: { label: 'Anxious' },
};

export const percent = (share) => `${Math.round(share * 100)}%`;
export const signed = (value, digits = 2) => `${value >= 0 ? '+' : '−'}${Math.abs(value).toFixed(digits)}`;
